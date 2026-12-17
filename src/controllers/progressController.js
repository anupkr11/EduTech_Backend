import Course from "../models/Course.js";
import { earn } from "../rewards.js";
import Progress from "../models/Progress.js";

export const updateProgress = async (req, res) => {
  const { courseId } = req.params;
  const { lessonIndex } = req.body;

  try {
    const course = await Course.findById(courseId).select("lessons").lean();
    if (
      !Number.isInteger(lessonIndex) ||
      lessonIndex < 0 ||
      !course?.lessons[lessonIndex]
    )
      return res.status(400).json({ msg: "Invalid lesson" });
    const progress = await Progress.findOneAndUpdate(
      { userId: req.user.id, courseId },
      { $addToSet: { completedLessons: lessonIndex } },
      { new: false },
    );
    if (!progress) return res.status(403).json({ msg: "Enrollment required" });
    if (!progress.completedLessons.includes(lessonIndex)) {
      await earn(
        req.user.id,
        courseId,
        "lesson",
        lessonIndex,
        course.lessons[lessonIndex].title,
      );
      progress.completedLessons.push(lessonIndex);
    }
    res.json(progress);
  } catch {
    res.status(400).json({ msg: "Could not update progress" });
  }
};

export const getMyProgress = async (req, res) => {
  try {
    const progress = await Progress.find({ userId: req.user.id }).populate(
      "courseId",
    );

    res.json(progress);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};
