const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Student = require("../models/Student");
const { uploadBuffer } = require("../config/cloudinary");
const { sendWelcomeEmail } = require("../config/mailer");

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, course } = req.body;

    // Prevent duplicate emails
    if (await Student.findOne({ email })) {
      return res.status(409).json({ message: "Email already registered" });
    }

    // Upload profile picture to Cloudinary (optional at registration)
    let profileImage = null;
    let profileImagePublicId = null;
    if (req.file) {
      const uploaded = await uploadBuffer(req.file.buffer);
      profileImage = uploaded.url;
      profileImagePublicId = uploaded.publicId;
    }

    // Hash password, then save. Role is NEVER taken from the request body.
    const hashedPassword = await bcrypt.hash(password, 10);
    const student = await Student.create({
      name,
      email,
      password: hashedPassword,
      course,
      profileImage,
      profileImagePublicId,
      role: "student",
    });

    // Welcome email: a mail failure must not break registration
    sendWelcomeEmail(student).catch((err) =>
      console.error("Welcome email failed:", err.message)
    );

    res.status(201).json({
      message: "Registration successful",
      student, // toJSON removes password
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email already registered" });
    }
    next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const student = await Student.findOne({ email }).select("+password");
    const isMatch = student && (await bcrypt.compare(password, student.password));
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: student._id, role: student.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "15m" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      student,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login };
