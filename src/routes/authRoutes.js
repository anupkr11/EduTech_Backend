import express from "express";
import { register, login } from "../controllers/authController.js";

const router = express.Router();

router.use((req, res, next) => {
  const { email, password } = req.body || {};
  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !/^\S+@\S+\.\S+$/.test(email.trim()) ||
    typeof password !== "string" ||
    !password
  )
    return res.status(400).json({ msg: "Enter a valid email and password." });
  req.body.email = email.trim();
  next();
});
router.post(
  "/register",
  (req, res, next) => {
    const { name, password } = req.body;
    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 80 ||
      password.length < 8 ||
      Buffer.byteLength(password) > 72
    )
      return res
        .status(400)
        .json({
          msg: "Enter a name and a password with at least 8 characters and up to 72 bytes.",
        });
    req.body.name = name.trim();
    next();
  },
  register,
);
router.post("/login", login);

export default router;
