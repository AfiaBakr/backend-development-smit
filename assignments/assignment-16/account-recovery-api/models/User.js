const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },

    // Only the bcrypt hash is stored here
    password: {
        type: String,
        required: true
    },

    profileImage: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },

    isVerified: {
        type: Boolean,
        default: false
    },

    // SHA-256 hashes of the tokens, never the tokens themselves
    verificationToken: String,
    verificationTokenExpiry: Date,

    resetPasswordToken: String,
    resetPasswordExpiry: Date

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
