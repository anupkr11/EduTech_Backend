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
import cors from "cors";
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

app.use(cors());
app.use(express.json());

app.get("/api/activity", protect, activity);
app.post("/api/activity/read", protect, readActivity);
app.use("/api/programs", programs);
app.use("/api/skills", skillRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/payment", paymentRoutes);

const server = app.listen(process.env.PORT, () =>
  console.log(`Server running on port ${process.env.PORT}`),
);
activitySocket(attachRooms(server));
