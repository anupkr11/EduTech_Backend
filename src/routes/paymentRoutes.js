import express from "express";
import Stripe from "stripe";
import "dotenv/config";
import mongoose from "mongoose";
import Course from "../models/Course.js";
import Progress from "../models/Progress.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();
const key = process.env.STRIPE_SECRET_KEY;
const stripe = key?.startsWith("sk_test_") ? new Stripe(key) : null;
const origins = new Set([
  "https://edu-tech-alpha-two.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.CHECKOUT_ORIGINS || "").split(",").map(value => value.trim()).filter(Boolean),
]);

router.use(protect);
router.use((req, res, next) => {
  if (!stripe) return res.status(503).json({ error: "Stripe test checkout is not configured." });
  next();
});

router.post("/create-checkout-session", async (req, res) => {
  const { courseId, origin = req.headers.origin } = req.body;
  if (!origins.has(origin)) return res.status(400).json({ error: "Checkout is unavailable on this site." });
  if (!mongoose.isObjectIdOrHexString(courseId)) return res.sendStatus(400);
  try {
    const course = await Course.findById(courseId).select("title price");
    if (!course) return res.status(404).json({ error: "Course not found." });
    const userId = req.user.id;
    if (await Progress.exists({ userId, courseId })) {
      return res.status(409).json({ error: "Already enrolled." });
    }
    const amount = Math.round(course.price * 100);
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return res.status(400).json({ error: "Course price unavailable." });
    }
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      metadata: { userId, courseId, amount: String(amount) },
      line_items: [{
        price_data: { currency: "inr", product_data: { name: course.title }, unit_amount: amount },
        quantity: 1,
      }],
      success_url: origin + "/payment-success/" + courseId + "?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: origin + "/payment/" + courseId,
    });
    res.json({ url: session.url });
  } catch (error) {
    console.error("Checkout creation failed", error.type, error.code);
    res.status(502).json({ error: "Could not open Stripe test checkout. Please retry." });
  }
});

router.post("/confirm", async (req, res) => {
  const { sessionId, courseId } = req.body;
  if (typeof sessionId !== "string" || !/^cs_test_[a-zA-Z0-9]+$/.test(sessionId)
      || !mongoose.isObjectIdOrHexString(courseId)) {
    return res.status(400).json({ error: "Invalid checkout link." });
  }
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const userId = req.user.id;
    if (session.metadata?.userId !== userId || session.metadata.courseId !== courseId) {
      return res.status(403).json({ error: "Sign in with the account used for checkout." });
    }
    if (session.livemode || session.status !== "complete" || session.payment_status !== "paid"
        || session.currency !== "inr" || session.amount_total !== Number(session.metadata.amount)) {
      return res.status(409).json({ error: "Stripe has not confirmed this payment yet." });
    }
    const filter = { userId, courseId };
    try {
      await Progress.updateOne(filter, { $setOnInsert: { completedLessons: [] } }, { upsert: true });
    } catch (error) {
      if (error.code !== 11000 || !(await Progress.exists(filter))) throw error;
    }
    res.json({ enrolled: true });
  } catch (error) {
    console.error("Checkout verification failed", error.type, error.code);
    res.status(502).json({ error: "Could not verify payment. Retry verification before paying again." });
  }
});

export default router;
