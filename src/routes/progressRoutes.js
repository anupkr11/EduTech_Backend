import express from "express";
import { updateProgress, getMyProgress } from "../controllers/progressController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/my", protect, getMyProgress); 
router.patch("/:courseId", protect, updateProgress);

export default router;
