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
    await PendingCheckout.create({ _id: session.id, userId, courseId });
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
    const result = await verifyAndEnroll(session, userId, courseId);
    res.status(result.status).json(result.body);
  } catch (error) {
    console.error("Checkout verification failed", error.type, error.code);
    res.status(502).json({ error: "Could not verify payment. Retry verification before paying again." });
  }
});

// Keep verification independent of the browser returning from Stripe.
const PendingCheckout = mongoose.model("PendingCheckout", new mongoose.Schema({
  _id: String,
  userId: { type: String, required: true },
  courseId: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  nextCheck: { type: Date, default: () => Date.now() + 30000, index: true },
}));

async function verifyAndEnroll(session, userId, courseId) {
  if (session.metadata?.userId !== userId || session.metadata.courseId !== courseId) {
    return { status: 403, body: { error: "Sign in with the account used for checkout." } };
  }
  if (session.livemode || session.status !== "complete" || session.payment_status !== "paid"
      || session.currency !== "inr" || session.amount_total !== Number(session.metadata.amount)) {
    return { status: 409, body: { error: "Stripe has not confirmed this payment yet." } };
  }
  const filter = { userId, courseId };
  try {
    await Progress.updateOne(filter, { $setOnInsert: { completedLessons: [] } }, { upsert: true });
  } catch (error) {
    if (error.code !== 11000 || !(await Progress.exists(filter))) throw error;
  }
  await PendingCheckout.deleteOne({ _id: session.id });
  return { status: 200, body: { enrolled: true } };
}

export function startCheckoutRecovery() {
  if (!stripe) return;
  async function recover() {
    try {
      const due = await PendingCheckout.find({ nextCheck: { $lte: new Date() } })
        .sort({ nextCheck: 1 }).limit(8).lean();
      await Promise.allSettled(due.map(async ({ _id, userId, courseId, attempts }) => {
        const delay = Math.min(30 * 2 ** attempts, 1800);
        await PendingCheckout.updateOne({ _id }, {
          $inc: { attempts: 1 }, $set: { nextCheck: new Date(Date.now() + delay * 1000) },
        });
        const session = await stripe.checkout.sessions.retrieve(_id);
        if (session.status === "expired") return PendingCheckout.deleteOne({ _id });
        if (session.status === "complete") await verifyAndEnroll(session, userId, courseId);
      })).then(results => {
        if (results.some(r => r.status === "rejected")) console.warn("Checkout recovery will retry");
      });
    } catch {
      console.warn("Pending checkout lookup failed");
    } finally {
      setTimeout(recover, 15000).unref();
    }
  }
  void recover();
}

export default router;
