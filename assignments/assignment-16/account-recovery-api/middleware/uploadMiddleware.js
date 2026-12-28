const multer = require("multer");
const path = require("path");

const allowedTypes = ["image/jpeg", "image/png"];
const allowedExtensions = [".jpg", ".jpeg", ".png"];

const upload = multer({
    // Keep the file in memory, not on disk
    storage: multer.memoryStorage(),

    // Maximum size 2 MB
    limits: { fileSize: 2 * 1024 * 1024, files: 1 },

    fileFilter: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        if (allowedTypes.includes(file.mimetype) && allowedExtensions.includes(extension)) {
            return cb(null, true);
        }

        cb(new Error("Only JPG, JPEG and PNG images are allowed"));
    }
});

// The file name and type can be faked, so check the first bytes too
const isRealImage = (buffer) => {
    const start = buffer.subarray(0, 8).toString("hex");

    return start.startsWith("ffd8ff") || start === "89504e470d0a1a0a";
};

const uploadProfileImage = (req, res, next) => {
    upload.single("profileImage")(req, res, (error) => {

        if (error) {
            if (error.code === "LIMIT_FILE_SIZE") {
                return res.status(413).json({ message: "Image must be 2 MB or smaller" });
            }

            return res.status(400).json({ message: error.message });
        }

        if (req.file && !isRealImage(req.file.buffer)) {
            return res.status(400).json({ message: "Only JPG, JPEG and PNG images are allowed" });
        }

        next();
    });
};

module.exports = uploadProfileImage;
