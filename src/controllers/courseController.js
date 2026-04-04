import Course from "../models/Course.js";

export const getCourses = async (req, res) => {
  const courses = await Course.find();

  const formatted = courses.map((course) => ({
    ...course._doc,

    // ✅ FIX FRONTEND EXPECTATION
    image: course.thumbnail,

    rating: course.rating || 4.5,
    students: course.students || 0,
    price: course.price || 499,
    originalPrice: course.originalPrice || 999,
  }));

  res.json(formatted);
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

  res.json(course);
};