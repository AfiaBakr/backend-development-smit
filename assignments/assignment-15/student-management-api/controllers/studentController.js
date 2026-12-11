const Student = require("../models/Student");
const { uploadBuffer, deleteImage } = require("../config/cloudinary");

// GET /api/student/profile
const getProfile = async (req, res) => {
  res.status(200).json({ student: req.user });
};

// PATCH /api/student/profile-image
const updateProfileImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please select an image (field: profileImage)" });
    }

    const student = await Student.findById(req.user._id).select("+profileImagePublicId");
    const oldPublicId = student.profileImagePublicId;

    const uploaded = await uploadBuffer(req.file.buffer);
    student.profileImage = uploaded.url;
    student.profileImagePublicId = uploaded.publicId;
    await student.save();

    await deleteImage(oldPublicId); // remove the previous picture

    res.status(200).json({ message: "Profile image updated", student });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfileImage };
