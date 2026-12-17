import { setTimeout as delay } from "node:timers/promises";
import express from "express";
import { randomUUID } from "node:crypto";
import { protect } from "../middlewares/authMiddleware.js";
import Progress from "../models/Progress.js";

// Single-process demo queue. No Docker socket or host execution inside the API.
const router = express.Router();
let waiting, job;
const recent = new Map();
router.post("/run", protect, async (req, res) => {
  const { language, source, stdin = "", courseId } = req.body || {};
  if (
    !["python", "java", "cpp", "javascript"].includes(language) ||
    typeof source !== "string" ||
    !source.trim() ||
    source.length > 12000 ||
    typeof stdin !== "string" ||
    stdin.length > 2000 ||
    typeof courseId !== "string" ||
    !/^[a-f0-9]{24}$/.test(courseId)
  )
    return res
      .status(400)
      .json({
        msg: "Check language, source (12,000 characters) and input (2,000 characters).",
      });
  try {
    if (!(await Progress.exists({ userId: req.user.id, courseId })))
      return res.sendStatus(403);
  } catch {
    return res.sendStatus(503);
  }
  // A worker briefly disappears between long polls or while reconnecting.
  for (let i = 0; !job && !waiting && i < 40; i++) {
    if (res.destroyed) return;
    await delay(100);
  }
  if (job || !waiting)
    return res
      .status(503)
      .json({
        msg: job
          ? "Compiler busy. Please retry."
          : "Compiler offline. Try a lesson challenge instead.",
      });
  if (recent.has(req.user.id))
    return res
      .status(429)
      .json({ msg: "Please wait a few seconds between runs." });
  recent.set(req.user.id, true);
  setTimeout(() => recent.delete(req.user.id), 3000).unref();
  const id = randomUUID();
  const timer = setTimeout(() => {
    job = null;
    res.status(504).json({ msg: "Runner timed out." });
  }, 18000);
  job = {
    id,
    finish: (result) => {
      clearTimeout(timer);
      res.json(result);
    },
  };
  waiting.json({ id, language, source, stdin });
  waiting = null;
});
router.use("/worker", (req, res, next) => {
  if (
    !process.env.RUNNER_TOKEN ||
    req.headers.authorization !== process.env.RUNNER_TOKEN
  )
    return res.sendStatus(403);
  next();
});
router.post("/worker/next", (req, res) => {
  if (waiting || job) return res.sendStatus(409);
  waiting = res;
  const timer = setTimeout(() => res.status(204).end(), 15000);
  res.on("close", () => {
    clearTimeout(timer);
    if (waiting === res) waiting = null;
  });
});
router.post("/worker/report", (req, res) => {
  if (!job || job.id !== req.body?.id) return res.sendStatus(404);
  job.finish({ output: req.body.output, ok: req.body.ok === true });
  job = null;
  res.sendStatus(204);
});
export default router;
