import express from "express";
import mongoose from "mongoose";
import helmet from "helmet";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import {
  Histogram,
  register,
  collectDefaultMetrics,
} from "@prometheus-io/client";

export function allowedOrigin(origin) {
  if (!origin) return true;
  const origins = [
    "https://edu-tech-alpha-two.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    ...(process.env.CHECKOUT_ORIGINS || "").split(",").map((o) => o.trim()),
  ];
  return origins.includes(origin);
}
export function installOperations(app) {
  const duration = new Histogram({
    name: "edulearn_request_seconds",
    help: "HTTP request duration by route and status",
    labelNames: ["method", "route", "status"],
    buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 30],
  });
  collectDefaultMetrics();
  app.disable("x-powered-by");
  if (process.env.RENDER === "true") app.set("trust proxy", 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(
    cors({ origin: (origin, done) => done(null, allowedOrigin(origin)) }),
  );
  app.use((req, res, next) => {
    const finish = duration.startTimer();
    res.once("finish", () => {
      const route = req.route?.path || "other";
      const seconds = finish({
        method: req.method,
        route,
        status: String(res.statusCode),
      });
      if ((seconds > 2 && route !== "/worker/next") || res.statusCode >= 500)
        console.warn(
          JSON.stringify({
            route,
            method: req.method,
            status: res.statusCode,
            ms: Math.round(seconds * 1000),
          }),
        );
    });
    next();
  });
  app.get("/api/health", (_req, res) => {
    const ok = mongoose.connection.readyState === 1;
    res
      .set("Cache-Control", "no-store")
      .status(ok ? 200 : 503)
      .json({
        status: ok ? "ok" : "starting",
        revision: process.env.RENDER_GIT_COMMIT?.slice(0, 7) || "local",
        playground: Boolean(process.env.RUNNER_TOKEN),
      });
  });
  const limit = (limit, skipSuccessfulRequests = false) =>
    rateLimit({
      windowMs: 60000,
      limit,
      skipSuccessfulRequests,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: { msg: "Too many requests. Please retry in a minute." },
    });
  app.use("/api/auth", limit(15, true));
  app.use("/api/auth/register", limit(10));
  app.use("/api/ai", limit(20));
  app.use("/api/payment", limit(30));
  app.use("/api/skills", limit(100));
  app.use(express.json({ limit: "96kb" }));
  if (process.env.METRICS_PORT) {
    const metrics = express();
    metrics.get("/metrics", async (_req, res) => {
      try {
        res.type(register.contentType).send(await register.metrics());
      } catch {
        res.sendStatus(500);
      }
    });
    metrics.listen(Number(process.env.METRICS_PORT));
  }
}
