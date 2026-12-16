import Progress from "../models/Progress.js";

export const updateProgress = async (req, res) => {
  const { courseId } = req.params;
  const { lessonIndex } = req.body;

  try {
    const progress = await Progress.findOneAndUpdate(
      { userId: req.user.id, courseId },
      { $addToSet: { completedLessons: lessonIndex } },
      { new: true }
    );
    if (!progress) return res.status(403).json({ msg: "Enrollment required" });
    res.json(progress);
  } catch {
    res.status(400).json({ msg: "Could not update progress" });
  }
};

export const getMyProgress = async (req, res) => {
  try {
    const progress = await Progress.find({ userId: req.user.id })
      .populate("courseId");

    res.json(progress);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};
