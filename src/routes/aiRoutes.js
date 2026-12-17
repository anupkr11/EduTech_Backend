import express from "express";
import axios from "axios";
import mongoose from "mongoose";
import Course from "../models/Course.js";
import { lessonFor } from "../lessonContent.js";

const router = express.Router();
const instructions = [
  "You are EduLearn's tutor. Reply in the learner's language and script. Use Roman Hinglish for Roman Hindi.",
  "Answer naturally, then show a specific example. Do not label sections Direct Answer or Concrete Example. Use short paragraphs, **bold** terms and fenced code when useful.",
  "Prefer under 120 words unless more detail is requested. Avoid filler. For a quiz ask one question and wait.",
  "When given a course, stay within that course. Anchor explanations and questions to the current lesson.",
  "If asked something unrelated, briefly redirect to a relevant example. Never pretend to have watched a video.",
].join(" ");

router.post("/chat", async (req, res) => {
  const { message, courseId, lessonIndex, history } = req.body || {};
  if (typeof message !== "string" || !message.trim() || message.length > 2000) {
    return res
      .status(400)
      .json({ msg: "Enter a question up to 2,000 characters." });
  }
  try {
    let context = "";
    if (courseId) {
      if (!mongoose.isObjectIdOrHexString(courseId)) return res.sendStatus(400);
      const course = await Course.findById(courseId)
        .select("title lessons")
        .lean();
      if (!course) return res.sendStatus(404);
      context = " Course: " + course.title;
      if (Number.isInteger(lessonIndex)) {
        const lesson = course.lessons[lessonIndex];
        if (!lesson) return res.sendStatus(400);
        const item = lessonFor(course, lesson);
        context += ". Lesson: " + lesson.title;
        if (item) context += ". " + item.summary + " " + item.example;
      }
    }
    const previous = Array.isArray(history)
      ? history
          .slice(-6)
          .filter(
            (entry) =>
              ["user", "assistant"].includes(entry?.role) &&
              typeof entry.content === "string",
          )
          .map(({ role, content }) => ({
            role,
            content: content.slice(0, 2000),
          }))
      : [];
    const { data } = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
        messages: [
          { role: "system", content: instructions + context },
          ...previous,
          { role: "user", content: message.trim() },
        ],
        max_completion_tokens: 1600,
      },
      {
        timeout: 22000,
        headers: { Authorization: "Bearer " + process.env.GROQ_API_KEY },
      },
    );
    const reply = data.choices[0].message.content?.trim();
    if (!reply) throw new Error("Empty response");
    res.json({ reply });
  } catch (error) {
    console.error("Tutor request failed", error.response?.status || error.code);
    res.status(503).json({ msg: "The tutor is unavailable. Please retry." });
  }
});
export default router;
