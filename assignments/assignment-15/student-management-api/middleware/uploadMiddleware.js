const multer = require("multer");

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png"];
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

// Memory storage: file stays in RAM (req.file.buffer) and goes straight to Cloudinary
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      const err = new Error("Only JPG, JPEG and PNG images are allowed");
      err.statusCode = 400;
      cb(err);
    }
  },
});

// Single image in the "profileImage" form-data field
const uploadProfileImage = upload.single("profileImage");

module.exports = { uploadProfileImage };
