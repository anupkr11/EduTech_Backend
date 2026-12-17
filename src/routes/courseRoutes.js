import { protect } from "../middlewares/authMiddleware.js";
import User from "../models/User.js";
import express from "express";
import {
  getCourses,
  createCourse,
  getCourseById,
} from "../controllers/courseController.js";

const router = express.Router();

router.get("/", getCourses);
router.post("/", protect, async (req, res, next) => {
  try {
    if (!(await User.exists({ _id: req.user.id, role: "admin" })))
      return res.sendStatus(403);
    await createCourse(req, res);
  } catch (err) {
    next(err);
  }
});
router.get("/:id", (req, res, next) => {
  if (!/^[0-9a-f]{24}$/i.test(req.params.id)) return res.sendStatus(400);
  getCourseById(req, res).catch(next);
});

export default router;
