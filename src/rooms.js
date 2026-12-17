import { allowedOrigin } from "./operations.js";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { randomBytes } from "node:crypto";
import * as Y from "yjs";
import User from "./models/User.js";
import Progress from "./models/Progress.js";

const valid = (value, max) =>
  typeof value === "string" && value.trim() && value.length <= max;

export function attachRooms(server) {
  const io = new Server(server, {
    path: "/api/live",
    cors: { origin: (origin, done) => done(null, allowedOrigin(origin)) },
    allowRequest: (request, done) =>
      done(null, allowedOrigin(request.headers.origin)),
    maxHttpBufferSize: 128000,
  });
  const rooms = new Map();
  io.use(async (socket, next) => {
    try {
      const { token, courseId, code } = socket.handshake.auth;
      const { id, exp } = jwt.verify(token, process.env.JWT_SECRET);
      if (
        typeof courseId !== "string" ||
        !/^[a-f0-9]{24}$/.test(courseId) ||
        typeof code !== "string" ||
        !/^(class|new|[A-F0-9]{8})$/.test(code)
      )
        return next(Error("Invalid course or room code."));
      const user = await User.findById(id).select("name").lean();
      if (!user || !(await Progress.exists({ userId: id, courseId })))
        return next(Error("Enroll in this course to join."));
      socket.data = {
        courseId,
        code,
        exp,
        name: user.name?.slice(0, 48) || "Student",
      };
      next();
    } catch {
      next(Error("Please sign in again."));
    }
  });
  io.on("connection", (socket) => {
    const { courseId, code, name, exp } = socket.data;
    const roomCode =
      code === "new" ? randomBytes(4).toString("hex").toUpperCase() : code;
    const key = courseId + ":" + roomCode;
    const reject = (message) => {
      socket.emit("roomError", message);
      socket.disconnect(true);
    };
    if (!rooms.has(key)) {
      if (code !== "new" && code !== "class")
        return reject("No active room for this code and course.");
      rooms.set(key, {
        people: new Map(),
        messages: [],
        lines: [],
        doc: new Y.Doc(),
        bytes: 0,
      });
    }
    const room = rooms.get(key);
    if (room.people.size >= 4)
      return reject("Room full. Up to four people can join.");
    const person = {
      id: socket.id,
      name,
      audio: false,
      video: false,
      screen: false,
    };
    room.people.set(socket.id, person);
    socket.join(key);
    const roster = () => io.to(key).emit("people", [...room.people.values()]);
    socket.emit("ready", {
      code: roomCode,
      messages: room.messages,
      lines: room.lines,
      doc: Y.encodeStateAsUpdate(room.doc),
    });
    socket.to(key).emit("arrival", socket.id);
    roster();
    const expiry = setTimeout(
      () => reject("Your session expired. Sign in again."),
      Math.min(2147483647, exp * 1000 - Date.now()),
    );
    let budget = 180;
    const refill = setInterval(() => {
      budget = 180;
    }, 3000);
    socket.use((_, next) => {
      if (--budget < 0) return reject("Too many updates. Rejoin the room.");
      next();
    });
    socket.on("media", (data) => {
      for (const k of ["audio", "video", "screen"])
        person[k] = data?.[k] === true;
      roster();
    });
    socket.on("signal", (data) => {
      if (!room.people.has(data?.to) || data.to === socket.id) return;
      io.to(data.to).emit("signal", {
        from: socket.id,
        description: data.description,
        candidate: data.candidate,
      });
    });
    socket.on("message", (text) => {
      if (!valid(text, 600)) return;
      const message = { name, text: text.trim(), from: socket.id };
      room.messages.push(message);
      if (room.messages.length > 50) room.messages.shift();
      io.to(key).emit("message", message);
    });
    socket.on("edit", (update) => {
      if (
        !(update instanceof Uint8Array) ||
        !update.length ||
        update.length > 54000
      )
        return reject("Invalid edit.");
      if (room.bytes + update.length > 1000000)
        return reject("Room editing limit reached. Start a new room.");
      try {
        Y.applyUpdate(room.doc, update);
        room.bytes += update.length;
        socket.to(key).emit("edit", update);
      } catch {
        reject("Could not synchronize edits.");
      }
    });
    socket.on("line", (line) => {
      if (
        !Array.isArray(line) ||
        line.length !== 4 ||
        !line.every((v) => Number.isFinite(v) && v >= 0 && v <= 1)
      )
        return;
      if (room.lines.length === 1800) room.lines.shift();
      room.lines.push(line);
      io.to(key).emit("line", line);
    });
    socket.on("clear", () => {
      if (room.people.keys().next().value !== socket.id) return;
      room.lines = [];
      io.to(key).emit("clear");
    });
    socket.on("disconnect", () => {
      clearInterval(refill);
      clearTimeout(expiry);
      room.people.delete(socket.id);
      if (room.people.size) {
        socket.to(key).emit("departure", socket.id);
        roster();
      } else {
        room.doc.destroy();
        rooms.delete(key);
      }
    });
  });
  return io;
}
