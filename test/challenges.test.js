import { test } from "node:test";
import assert from "node:assert/strict";
import { lessons } from "../src/lessonContent.js";
import { runChallenge, challenges } from "../src/challenges.js";

for (const { id } of lessons)
  test(id, () => {
    const [, starter, reference] = challenges[id];
    assert.ok(runChallenge(id, starter).some((r) => !r.passed));
    assert.ok(runChallenge(id, reference).every((r) => r.passed));
  });
test("checks the threshold and blocks calls and prototype access", () => {
  assert.deepEqual(
    runChallenge("sql", "row.active && row.age > 18").map((r) => r.passed),
    [true, true, false, true],
  );
  for (const code of [
    "row.constructor",
    "row.__proto__",
    "process.env",
    "row.active()",
    "this",
    "row.age = 2",
  ])
    assert.throws(() => runChallenge("sql", code));
});
