import Progress from "../models/Progress.js";
import coach, { Record } from "./coach.js";
import Course from "../models/Course.js";
import { lessons, lessonFor } from "../lessonContent.js";
import express from "express";
import axios from "axios";
import mongoose from "mongoose";
import { protect } from "../middlewares/authMiddleware.js";
import { concepts } from "../skillContent.js";

const topics = [
  ...concepts,
  ...lessons.map((item) => ({
    ...item,
    notes: item.summary + " " + item.example,
  })),
];

const Attempt = mongoose.model(
  "SkillAttempt",
  new mongoose.Schema(
    {
      user: { type: mongoose.Schema.Types.ObjectId, index: true },
      concept: String,
      explanation: String,
      probe: String,
      reflection: String,
      variant: Number,
      answer: Number,
      passed: Boolean,
    },
    { timestamps: true },
  ),
);
const router = express.Router();
router.use(protect);
router.use("/coach", coach);
const route = (fn) => (req, res, next) => fn(req, res).catch(next);
const validText = (value) =>
  typeof value === "string" && value.trim().length >= 3 && value.length <= 1500;

router.get(
  "/",
  route(async (req, res) => {
    let selection = concepts;
    if (req.query.courseId) {
      if (!mongoose.isObjectIdOrHexString(req.query.courseId))
        return res.sendStatus(400);
      const course = await Course.findById(req.query.courseId).lean();
      if (!course) return res.sendStatus(404);
      const ids = course.lessons.map((lesson) => lessonFor(course, lesson)?.id);
      selection = topics.filter((topic) => ids.includes(topic.id));
      if (req.query.topic)
        selection = selection.filter((topic) => topic.id === req.query.topic);
    }
    const latest = await Attempt.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user.id),
          passed: { $exists: true },
          concept: { $in: selection.map((item) => item.id) },
        },
      },
      { $sort: { updatedAt: -1, _id: -1 } },
      { $group: { _id: "$concept", attempt: { $first: "$$ROOT" } } },
    ]);
    res.json(
      selection.map(({ id, title, prompt, notes }) => ({
        id,
        title,
        prompt,
        notes,
        last: latest.find((record) => record._id === id)?.attempt,
      })),
    );
  }),
);

router.post(
  "/:concept/start",
  route(async (req, res) => {
    const c = topics.find((item) => item.id === req.params.concept);
    const { explanation } = req.body;
    if (!c || !validText(explanation))
      return res
        .status(400)
        .json({ msg: "Enter a short explanation (3–1500 characters)." });
    const previous = await Attempt.findOne({
      user: req.user.id,
      concept: c.id,
      passed: { $exists: true },
    }).sort({ updatedAt: -1 });
    const variant = previous ? (previous.variant + 1) % c.tasks.length : 0;
    let probe = c.probe;
    if (process.env.GROQ_API_KEY) {
      try {
        const { data } = await axios.post(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
            messages: [
              {
                role: "system",
                content:
                  "Ask exactly one short question about the current topic only. Default to English. Only switch to Hindi or Hinglish when the learner writes in that language. Match their script. If the explanation is unrelated, bring it back to this topic. Never reveal the answer. Topic: " +
                  c.title +
                  ". Notes: " +
                  c.notes,
              },
              { role: "user", content: explanation },
            ],
            max_completion_tokens: 768,
          },
          {
            timeout: 8000,
            headers: { Authorization: "Bearer " + process.env.GROQ_API_KEY },
          },
        );
        probe = data.choices[0].message.content?.trim() || probe;
      } catch {
        /* The instructor question keeps the exercise available offline. */
      }
    }
    const attempt = await Attempt.create({
      user: req.user.id,
      concept: c.id,
      explanation,
      probe,
      variant,
    });
    const [question, code, options] = c.tasks[variant];
    res.json({ id: attempt.id, probe, question, code, options });
  }),
);

router.post(
  "/attempt/:id/finish",
  route(async (req, res) => {
    const { reflection, answer } = req.body;
    if (
      !mongoose.isObjectIdOrHexString(req.params.id) ||
      !validText(reflection) ||
      !Number.isInteger(answer)
    )
      return res
        .status(400)
        .json({ msg: "Enter your reasoning and select an answer." });
    const filter = { _id: req.params.id, user: req.user.id };
    const attempt = await Attempt.findOne(filter);
    if (!attempt) return res.sendStatus(404);
    const c = topics.find((item) => item.id === attempt.concept);
    const [, , options, correct] = c.tasks[attempt.variant];
    if (answer < 0 || answer >= options.length) return res.sendStatus(400);
    await Attempt.updateOne(
      { ...filter, passed: { $exists: false } },
      { $set: { reflection, answer, passed: answer === correct } },
    );
    const result = await Attempt.findOne(filter);
    res.json({
      passed: result.passed,
      notes: c.notes,
      correct: options[correct],
    });
  }),
);
router.get(
  "/readiness",
  route(async (req, res) => {
    const user = new mongoose.Types.ObjectId(req.user.id);
    const enrollments = await Progress.find({ userId: user })
      .select("courseId")
      .populate("courseId", "title lessons.title")
      .lean();
    const courses = enrollments.map((p) => p.courseId).filter(Boolean);
    const topics = courses.flatMap((course) =>
      course.lessons.flatMap((lesson) => {
        const item = lessonFor(course, lesson);
        return item
          ? [
              {
                courseId: String(course._id),
                course: course.title,
                id: item.id,
                title: item.title,
              },
            ]
          : [];
      }),
    );
    const [records, checks] = await Promise.all([
      Record.find({ user, course: { $in: courses.map((c) => c._id) } })
        .select("course topic score tests.passed")
        .lean(),
      Attempt.aggregate([
        {
          $match: {
            user,
            passed: { $exists: true },
            concept: { $in: topics.map((t) => t.id) },
          },
        },
        { $sort: { updatedAt: -1, _id: -1 } },
        { $group: { _id: "$concept", passed: { $first: "$passed" } } },
      ]),
    ]);
    res.json(
      topics.map((t) => {
        const record = records.find(
          (r) => String(r.course) === t.courseId && r.topic === t.id,
        );
        const tests = record?.tests || [];
        return {
          ...t,
          code: tests.length
            ? tests.filter((r) => r.passed).length / tests.length
            : null,
          interview: record?.score == null ? null : record.score / 10,
          check: checks.find((c) => c._id === t.id)?.passed ?? null,
        };
      }),
    );
  }),
);
export default router;
