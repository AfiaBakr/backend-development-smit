const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false, // never returned by default queries (stores bcrypt hash)
    },
    course: {
      type: String,
      required: [true, "Course is required"],
      trim: true,
    },
    profileImage: {
      type: String, // Cloudinary secure URL (JPG / JPEG / PNG)
      default: null,
    },
    profileImagePublicId: {
      type: String, // used to delete/replace the image on Cloudinary
      default: null,
      select: false,
    },
    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },
  },
  { timestamps: true }
);

// Safety net: strip sensitive fields from every JSON response
studentSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.profileImagePublicId;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Student", studentSchema);
