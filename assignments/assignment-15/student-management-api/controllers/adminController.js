const mongoose = require("mongoose");
const Student = require("../models/Student");
const { deleteImage } = require("../config/cloudinary");

// GET /api/admin/students
const getAllStudents = async (req, res, next) => {
  try {
    const students = await Student.find({ role: "student" }).sort({ createdAt: -1 });
    res.status(200).json({ count: students.length, students });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/students/:id
const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid student id" });
    }

    const student = await Student.findById(id).select("+profileImagePublicId");
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    if (student.role === "admin") {
      return res.status(403).json({ message: "Admin accounts cannot be deleted" });
    }

    await deleteImage(student.profileImagePublicId);
    await student.deleteOne();

    res.status(200).json({ message: "Student deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllStudents, deleteStudent };
