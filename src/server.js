import {
  activity,
  activitySocket,
  readActivity,
  startRewards,
} from "./rewards.js";
import { protect } from "./middlewares/authMiddleware.js";
import { attachRooms } from "./rooms.js";
import programs from "./routes/programs.js";
import skillRoutes from "./routes/skillRoutes.js";
import express from "express";
import dotenv from "dotenv";
import { installOperations } from "./operations.js";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import progressRoutes from "./routes/progressRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import paymentRoutes, {
  startCheckoutRecovery,
} from "./routes/paymentRoutes.js";

dotenv.config();
connectDB().then(() => {
  startCheckoutRecovery();
  startRewards();
});

const app = express();

installOperations(app);

app.get("/api/activity", protect, activity);
app.post("/api/activity/read", protect, readActivity);
app.use("/api/programs", programs);
app.use("/api/skills", skillRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/payment", paymentRoutes);

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status =
    err.status === 413
      ? 413
      : err.status === 400 || err.name === "ValidationError"
        ? 400
        : 500;
  res
    .status(status)
    .json({
      msg:
        status === 500 ? "Request failed. Please retry." : "Invalid request.",
    });
});
const server = app.listen(process.env.PORT, () =>
  console.log(`Server running on port ${process.env.PORT}`),
);
activitySocket(attachRooms(server));
