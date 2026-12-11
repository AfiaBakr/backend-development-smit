const cloudinary = require("cloudinary").v2;

// Configure Cloudinary credentials from environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload an in-memory image buffer (from Multer memoryStorage) to Cloudinary.
 * @param {Buffer} buffer - file buffer (req.file.buffer)
 * @returns {Promise<{url: string, publicId: string}>}
 */
const uploadBuffer = (buffer) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: "student-portal/profiles" }, (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      })
      .end(buffer);
  });

/** Delete an image from Cloudinary (errors are logged, never thrown). */
const deleteImage = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary delete error:", error.message);
  }
};

module.exports = { cloudinary, uploadBuffer, deleteImage };
