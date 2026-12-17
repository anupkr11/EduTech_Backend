import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { once } from "node:events";
import { installOperations } from "../src/operations.js";
import auth from "../src/routes/authRoutes.js";
import courses from "../src/routes/courseRoutes.js";

test("public API boundaries and login throttling", async (t) => {
  const app = express();
  installOperations(app);
  app.use("/api/auth", auth);
  app.use("/api/courses", courses);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const base = "http://127.0.0.1:" + server.address().port + "/api/";
  const post = (path, body) =>
    fetch(base + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  const health = await fetch(base + "health", {
    headers: { Origin: "https://example.invalid" },
  });
  assert.equal(health.status, 503);
  assert.equal(health.headers.get("access-control-allow-origin"), null);
  assert.equal(health.headers.get("x-content-type-options"), "nosniff");
  assert.equal((await post("courses", {})).status, 401);
  assert.equal((await fetch(base + "courses/invalid")).status, 400);
  assert.equal(
    (
      await post("auth/register", {
        name: "Demo",
        email: "test@example.test",
        password: "short",
      })
    ).status,
    400,
  );
  for (let i = 0; i < 14; i++)
    assert.equal(
      (await post("auth/login", { email: [], password: "x" })).status,
      400,
    );
  assert.equal((await post("auth/login", {})).status, 429);
});
