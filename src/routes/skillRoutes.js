import express from "express";
import axios from "axios";
import mongoose from "mongoose";
import { protect } from "../middlewares/authMiddleware.js";
import { concepts } from "../skillContent.js";

const Attempt = mongoose.model("SkillAttempt", new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, index: true }, concept: String,
  explanation: String, probe: String, reflection: String, variant: Number,
  answer: Number, passed: Boolean
}, { timestamps: true }));
const router = express.Router();
router.use(protect);
const route = fn => (req, res, next) => fn(req, res).catch(next);
const validText = value => typeof value === "string" && value.trim().length >= 3 && value.length <= 1500;

router.get("/", route(async (req, res) => {
  const latest = await Attempt.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(req.user.id), passed: { $exists: true } } },
    { $sort: { updatedAt: -1, _id: -1 } },
    { $group: { _id: "$concept", attempt: { $first: "$$ROOT" } } }
  ]);
  res.json(concepts.map(({ id, title, prompt, notes }) => ({
    id, title, prompt, notes, last: latest.find(record => record._id === id)?.attempt
  })));
}));

router.post("/:concept/start", route(async (req, res) => {
  const c = concepts.find(item => item.id === req.params.concept);
  const { explanation } = req.body;
  if (!c || !validText(explanation)) return res.status(400).json({ msg: "Enter a short explanation (3–1500 characters)." });
  const previous = await Attempt.findOne({ user: req.user.id, concept: c.id, passed: { $exists: true } }).sort({ updatedAt: -1 });
  const variant = previous ? (previous.variant + 1) % c.tasks.length : 0;
  let probe = c.probe;
  if (process.env.GROQ_API_KEY) {
    try {
      const { data } = await axios.post("https://api.groq.com/openai/v1/chat/completions", {
        model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
        messages: [{ role: "system", content: "Ask one specific follow-up about the learner's explanation in their language (English, Hindi or Hinglish). Use these lesson notes. Do not give the answer: " + c.notes }, { role: "user", content: explanation }],
        max_completion_tokens: 768
      }, { timeout: 8000, headers: { Authorization: "Bearer " + process.env.GROQ_API_KEY } });
      probe = data.choices[0].message.content?.trim() || probe;
    } catch { /* The instructor question keeps the exercise available offline. */ }
  }
  const attempt = await Attempt.create({ user: req.user.id, concept: c.id, explanation, probe, variant });
  const [question, code, options] = c.tasks[variant];
  res.json({ id: attempt.id, probe, question, code, options });
}));

router.post("/attempt/:id/finish", route(async (req, res) => {
  const { reflection, answer } = req.body;
  if (!mongoose.isObjectIdOrHexString(req.params.id) || !validText(reflection) || !Number.isInteger(answer)) return res.status(400).json({ msg: "Enter your reasoning and select an answer." });
  const filter = { _id: req.params.id, user: req.user.id };
  const attempt = await Attempt.findOne(filter);
  if (!attempt) return res.sendStatus(404);
  const c = concepts.find(item => item.id === attempt.concept);
  const [, , options, correct] = c.tasks[attempt.variant];
  if (answer < 0 || answer >= options.length) return res.sendStatus(400);
  await Attempt.updateOne({ ...filter, passed: { $exists: false } }, { $set: { reflection, answer, passed: answer === correct } });
  const result = await Attempt.findOne(filter);
  res.json({ passed: result.passed, notes: c.notes, correct: options[correct] });
}));
export default router;
