import express from "express";
import { updateProgress, getMyProgress, enrollCourse } from "../controllers/progressController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/my", protect, getMyProgress); 
router.patch("/:courseId", protect, updateProgress);
router.post("/enroll", protect, enrollCourse);

export default router;