import { lessonFor } from "../lessonContent.js";
import Course from "../models/Course.js";

export const getCourses = async (req, res, next) => {
  try {
    if (req.query.view === "cards") {
      const cards = await Course.find()
        .select("title description category instructor duration level thumbnail rating students price originalPrice")
        .lean();
      return res.json(cards);
    }

    const courses = await Course.find();
    res.json(courses.map((course) => ({
      ...course.toObject(),
      image: course.thumbnail,
      rating: course.rating || 4.5,
      students: course.students || 0,
      price: course.price || 499,
      originalPrice: course.originalPrice || 999,
    })));
  } catch (error) {
    next(error);
  }
};

export const createCourse = async (req, res) => {
  const course = await Course.create(req.body);
  res.json(course);
};

export const getCourseById = async (req, res) => {
  const course = await Course.findById(req.params.id);

  if (!course) {
    return res.status(404).json({ msg: "Course not found" });
  }

  const details = course.toObject();
  details.lessons = details.lessons.map(lesson => {
    const item = lessonFor(details, lesson);
    if (!item) return lesson;
    return {
      ...lesson,
      topic: item.id,
      demo: "/lessons/" + item.id + ".mp4",
      summary: item.summary,
      example: item.example,
      video: ["ux", "aws", "stl"].includes(item.id) ? null : lesson.video,
    };
  });
  res.json(details);
};
