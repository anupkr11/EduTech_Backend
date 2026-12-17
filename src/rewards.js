import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { createHash } from "node:crypto";
import Redis from "ioredis";
import { Kafka, logLevel } from "kafkajs";
import { indiaDay, streak } from "./streak.js";

const schema = new mongoose.Schema({
  _id: String,
  user: String,
  day: Number,
  xp: Number,
  label: String,
  created: Date,
  sent: { type: Boolean, default: false },
  delivered: { type: Boolean, default: false },
  read: { type: Boolean, default: false },
});
schema.index({ user: 1, created: -1 });
schema.index({ sent: 1, created: 1 });
const Award = mongoose.model("LearningAward", schema);
const rules = {
  lesson: [10, "Lesson completed"],
  code: [20, "Coding challenge passed"],
  interview: [25, "Interview passed"],
};
const board = "edulearn:xp:v1",
  topic = "edulearn.activity.v1";
let cache,
  channel,
  producer,
  ready = false,
  busy = false;

export function activitySocket(io) {
  channel = io.of("/activity");
  channel.use((socket, next) => {
    try {
      const auth = jwt.verify(
        socket.handshake.auth.token,
        process.env.JWT_SECRET,
      );
      socket.data.user = auth.id;
      socket.data.exp = auth.exp;
      next();
    } catch {
      next(Error("Sign in again"));
    }
  });
  channel.on("connection", (socket) => {
    socket.join(socket.data.user);
    const timer = setTimeout(
      () => socket.disconnect(true),
      Math.min(2147483647, socket.data.exp * 1000 - Date.now()),
    );
    socket.on("disconnect", () => clearTimeout(timer));
  });
}

async function insert(user, key, label, xp, day) {
  try {
    const result = await Award.updateOne(
      { _id: user + ":" + key },
      { $setOnInsert: { user, label, xp, day, created: new Date() } },
      { upsert: true },
    );
    return result.upsertedCount === 1;
  } catch (e) {
    if (e.code === 11000) return false;
    throw e;
  }
}

export async function earn(user, course, kind, lesson, title) {
  try {
    const day = indiaDay();
    const [xp, action] = rules[kind];
    const fresh = await insert(
      user,
      [course, kind, lesson].join(":"),
      action + " · " + title,
      xp,
      day,
    );
    if (!fresh) {
      if (kind === "lesson" || (await Award.exists({ user, day }))) return;
      if (
        !(await insert(
          user,
          "practice:" + day,
          "Daily practice · " + title,
          0,
          day,
        ))
      )
        return;
    }
    void publish();
  } catch {
    console.warn("Could not record learning activity");
  }
}

const totals = (filter = {}) =>
  Award.aggregate([
    { $match: filter },
    { $group: { _id: "$user", xp: { $sum: "$xp" } } },
    { $sort: { xp: -1, _id: -1 } },
  ]);
async function rebuild() {
  ready = false;
  const rows = await totals();
  if (rows.length)
    await cache.zadd(board, "GT", ...rows.flatMap((r) => [r.xp, r._id]));
  ready = true;
}
async function notify(id) {
  const event = await Award.findById(id).lean();
  if (!event || event.delivered) return;
  if (ready) {
    try {
      const [row] = await totals({ user: event.user });
      await cache.zadd(board, "GT", row.xp, event.user);
    } catch {
      ready = false;
    }
  }
  const result = await Award.updateOne(
    { _id: id, delivered: false },
    { $set: { delivered: true } },
  );
  if (!result.modifiedCount) return;
  channel.to(event.user).emit("earned", { label: event.label, xp: event.xp });
  if (event.xp) channel.except(event.user).emit("ranking");
}
async function publish() {
  if (busy || !channel) return;
  busy = true;
  try {
    const batch = await Award.find({ sent: false })
      .sort({ created: 1 })
      .limit(50)
      .lean();
    if (!batch.length) return;
    if (producer) {
      try {
        await producer.send({
          topic,
          messages: batch.map((a) => ({ key: a.user, value: a._id })),
        });
      } catch {
        for (const a of batch) await notify(a._id);
        return;
      }
    } else {
      for (const a of batch) await notify(a._id);
      if (process.env.KAFKA_BROKER) return;
    }
    await Award.updateMany(
      { _id: { $in: batch.map((a) => a._id) } },
      { $set: { sent: true } },
    );
  } catch {
    console.warn("Learning activity delivery will retry");
  } finally {
    busy = false;
  }
}
async function connectBroker() {
  const kafka = new Kafka({
    clientId: "edulearn",
    brokers: [process.env.KAFKA_BROKER],
    logLevel: logLevel.ERROR,
    retry: { retries: 3 },
  });
  const admin = kafka.admin(),
    consumer = kafka.consumer({ groupId: "edulearn-notifications-v1" }),
    writer = kafka.producer();
  try {
    await admin.connect();
    if (!(await admin.listTopics()).includes(topic))
      await admin.createTopics({
        topics: [{ topic, numPartitions: 1, replicationFactor: 1 }],
        waitForLeaders: true,
      });
    await consumer.connect();
    await consumer.subscribe({ topic, fromBeginning: true });
    await consumer.run({
      eachMessage: async ({ message }) => notify(message.value.toString()),
    });
    await writer.connect();
    producer = writer;
    console.log("Learning events connected to Kafka");
    void publish();
  } catch {
    await Promise.allSettled([writer.disconnect(), consumer.disconnect()]);
    setTimeout(connectBroker, 15000).unref();
  } finally {
    await admin.disconnect().catch(() => {});
  }
}
export function startRewards() {
  if (process.env.REDIS_URL) {
    cache = new Redis(process.env.REDIS_URL, {
      enableOfflineQueue: false,
      commandTimeout: 1200,
      maxRetriesPerRequest: 1,
    });
    cache.on("error", () => {
      ready = false;
    });
    cache.on("close", () => {
      ready = false;
    });
    cache.on("ready", () =>
      rebuild()
        .then(() => console.log("Leaderboard ready in Redis"))
        .catch(() => {
          ready = false;
        }),
    );
  }
  if (process.env.KAFKA_BROKER) void connectBroker();
  setInterval(() => void publish(), 3000).unref();
  setInterval(async () => {
    try {
      if (!ready && cache?.status === "ready") await rebuild();
      const stale = await Award.find({
        delivered: false,
        created: { $lte: new Date(Date.now() - 10000) },
      })
        .limit(50)
        .lean();
      for (const a of stale) await notify(a._id);
    } catch {
      console.warn("Activity recovery will retry");
    }
  }, 15000).unref();
}

function entry(user, xp, me) {
  return {
    name:
      user === me
        ? "You"
        : "Learner " +
          createHash("sha256")
            .update(user)
            .digest("hex")
            .slice(0, 6)
            .toUpperCase(),
    xp,
    me: user === me,
  };
}
async function leaderboard(user) {
  if (ready) {
    try {
      const [top, rank] = await Promise.all([
        cache.zrevrange(board, 0, 9, "WITHSCORES"),
        cache.zrevrank(board, user),
      ]);
      const leaders = [];
      for (let i = 0; i < top.length; i += 2)
        leaders.push(entry(top[i], Number(top[i + 1]), user));
      return { leaders, rank: rank === null ? null : rank + 1 };
    } catch {
      ready = false;
    }
  }
  const rows = await totals();
  return {
    leaders: rows.slice(0, 10).map((r) => entry(r._id, r.xp, user)),
    rank: rows.findIndex((r) => r._id === user) + 1 || null,
  };
}
export async function activity(req, res) {
  try {
    const user = req.user.id;
    const [ranking, days, recent, unread, score] = await Promise.all([
      leaderboard(user),
      Award.distinct("day", { user }),
      Award.find({ user })
        .sort({ created: -1 })
        .limit(8)
        .select("label xp created read -_id")
        .lean(),
      Award.countDocuments({ user, read: false }),
      totals({ user }),
    ]);
    res.json({
      ...ranking,
      streak: streak(days),
      recent,
      unread,
      xp: score[0]?.xp || 0,
    });
  } catch {
    res.sendStatus(503);
  }
}
export async function readActivity(req, res) {
  try {
    const until = new Date(req.body?.until);
    if (!Number.isFinite(until.getTime())) return res.sendStatus(400);
    await Award.updateMany(
      { user: req.user.id, read: false, created: { $lte: until } },
      { $set: { read: true } },
    );
    res.sendStatus(204);
  } catch {
    res.sendStatus(503);
  }
}
