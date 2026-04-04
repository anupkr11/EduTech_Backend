import Progress from "../models/Progress.js";

export const updateProgress = async (req, res) => {
  const { courseId } = req.params;
  const { lessonIndex } = req.body;

  let progress = await Progress.findOne({
    userId: req.user.id,
    courseId
  });

  if (!progress) {
    progress = await Progress.create({
      userId: req.user.id,
      courseId,
      completedLessons: [lessonIndex]
    });
  } else {
    if (!progress.completedLessons.includes(lessonIndex)) {
      progress.completedLessons.push(lessonIndex);
      await progress.save();
    }
  }

  res.json(progress);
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

export const enrollCourse = async (req, res) => {
  const { courseId } = req.body;

  try {
    // check if already enrolled
    const existing = await Progress.findOne({
      userId: req.user.id,
      courseId,
    });

    if (existing) {
      return res.status(400).json({ msg: "Already enrolled" });
    }

    const progress = await Progress.create({
      userId: req.user.id,
      courseId,
      completedLessons: [],
    });

    res.json(progress);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

