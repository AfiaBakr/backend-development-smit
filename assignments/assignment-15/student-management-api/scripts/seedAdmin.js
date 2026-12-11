// Instructor-approved admin seed script. Run once: npm run seed:admin
require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Student = require("../models/Student");

const seedAdmin = async () => {
  await connectDB();
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first");
    process.exit(1);
  }

  const exists = await Student.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (exists) {
    console.log("Admin already exists:", exists.email);
  } else {
    await Student.create({
      name: ADMIN_NAME || "System Admin",
      email: ADMIN_EMAIL,
      password: await bcrypt.hash(ADMIN_PASSWORD, 10),
      course: "Administration",
      role: "admin",
    });
    console.log("Admin created:", ADMIN_EMAIL);
  }
  await mongoose.disconnect();
};

seedAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});
