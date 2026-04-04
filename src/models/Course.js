import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
  title: String,
  description: String,
  instructor: String,
  category: String,
  duration: String,
  level: String,

  // ✅ MATCH YOUR DB
  thumbnail: String,

  // ✅ ADD THESE (WITH DEFAULTS → NO DB BREAK)
  rating: {
    type: Number,
    default: 4.5,
  },
  students: {
    type: Number,
    default: 0,
  },
  price: {
    type: Number,
    default: 499,
  },
  originalPrice: {
    type: Number,
    default: 999,
  },

  lessons: [
    {
      title: String,
      video: String,
      duration: String,
    },
  ],

  enrolledStudents: [
    { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  ],
}, { timestamps: true });

export default mongoose.model("Course", courseSchema);