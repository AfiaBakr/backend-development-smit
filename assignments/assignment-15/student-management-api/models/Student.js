const mongoose = require("mongoose");

// Create Student Schema
const studentSchema = new mongoose.Schema(
    {
        // Student Name
        name: {
            type: String,
            required: [true, "Student name is required"],
            trim: true,
            minlength: [2, "Name must be at least 2 characters"]
        },

        // Student Email
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                "Please enter a valid email address"
            ]
        },

        // Student Password
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [8, "Password must be at least 8 characters"],
            select: false
        },

        // Student Course
        course: {
            type: String,
            required: [true, "Course is required"],
            trim: true
        },

        // Student Profile Image
        profileImage: {
            type: String,
            default: null
        },

        // Student Role
        role: {
            type: String,
            enum: ["student", "admin"],
            default: "student"
        }
    },

    {
        timestamps: true
    }
);

// Create Student Model
const Student = mongoose.model("Student", studentSchema);

// Export Student Model
module.exports = Student;