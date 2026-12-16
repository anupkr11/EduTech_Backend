import express from "express";
import Stripe from "stripe";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

router.post("/create-checkout-session", async (req, res) => {
  try {
    if (!stripe) return res.status(503).json({ error: "Checkout is unavailable." });
    const { courseId, title } = req.body;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: { name: title },
            unit_amount: 49900,
          },
          quantity: 1,
        },
      ],
      success_url: `https://edu-tech-alpha-two.vercel.app/payment-success/${courseId}`,
      cancel_url: `https://edu-tech-alpha-two.vercel.app/courses`,
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error("Stripe Error:", err.message);
    res.status(500).json({ error: "Payment failed" });
  }
});

export default router;