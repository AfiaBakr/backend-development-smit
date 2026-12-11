// Step 6: Create models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    isVerified: {
        type: Boolean,
        default: false
    },

    verificationToken: {
        type: String
    },

    verificationTokenExpiry: {
        type: Date
    }

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);