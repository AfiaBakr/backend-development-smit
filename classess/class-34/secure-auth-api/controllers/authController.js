const bcrypt = require("bcrypt");
const crypto = require("crypto");

// const User = require("../models/User");
// const transporter = require("../config/mailer");

const User = require("../models/User");
const transporter = require("../config/mailer");

// Register User
const registerUser = async (req, res) => {

    try {
        const { name, email, password } = req.body;

        // Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name and email or password are required"
            });
        }

        // Check existing user
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // Generate random verification token
        const verificationToken = crypto
            .randomBytes(32)
            .toString("hex");

        // Hash token before saving in database
        const hashedToken = crypto
            .createHash("sha256")
            .update(verificationToken)
            .digest("hex");

        // Token valid for 15 minutes
        const expiry = Date.now() + 15 * 60 * 1000;
        // Create user
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            isVerified: false,
            verificationToken: hashedToken,
            verificationTokenExpiry: expiry
        });

        // Create verification link
        const verificationLink =
            `${process.env.BASE_URL}/api/auth/verify/${verificationToken}`;

        // Send verification email
        await transporter.sendMail({

            from: process.env.EMAIL_USER,

            to: email,

            subject: "Verify Your Email",

            html: `
                <h2>Hello ${name}!</h2>

                <p>Thank you for registering.</p>

                <p>Please click the link below to verify your email:</p>

                <a href="${verificationLink}">
                    Verify My Email
                </a>

                <p>This link expires in 15 minutes.</p>
            `
        });

        res.status(201).json({
            message: "Registration successful. Please check your email."
        });

    } catch (error) {
        console.log("Registration Error:", error.message);

        res.status(500).json({
            message: "Registration failed"
        });
    }
};


// Verify Email
const verifyEmail = async (req, res) => {

    try {
        const { token } = req.params;

        // Hash received token
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find user using token and expiry
        const user = await User.findOne({
            verificationToken: hashedToken,
            verificationTokenExpiry: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired verification link"
            });
        }

        // Verify user account
        user.isVerified = true;

        // Remove verification token
        user.verificationToken = undefined;
        user.verificationTokenExpiry = undefined;

        await user.save();

        res.status(200).json({
            message: "Email verified successfully!"
        });

    } catch (error) {
        console.log("Verification Error:", error.message);

        res.status(500).json({
            message: "Email verification failed"
        });
    }
};
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(200).json({
                message: "If the account exists, a reset email will be sent."
            });
        }

        // Generate random reset token
        const resetToken = crypto
            .randomBytes(32)
            .toString("hex");

        // Hash token before saving
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Token expires in 15 minutes
        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpiry = Date.now() + 15 * 60 * 1000;

        await user.save();

        // Send reset email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Password Reset Request",
            text: `Your password reset token is: ${resetToken}.
                   It expires in 15 minutes.`
        });

        res.status(200).json({
            message: "If the account exists, a reset email will be sent."
        });

    } catch (error) {
        res.status(500).json({
            message: "Something went wrong"
        });
    }
};

const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { newPassword } = req.body;

        if (!newPassword || newPassword.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        // Hash received token
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find user with valid token
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpiry: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired reset token"
            });
        }

        // Hash new password
        user.password = await bcrypt.hash(newPassword, 12);
        

        // Clear reset token
        user.resetPasswordToken = undefined;
        user.resetPasswordExpiry = undefined;

        await user.save();

        res.status(200).json({
            message: "Password reset successfully!"
        });

    } catch (error) {
        res.status(500).json({
            message: "Password reset failed"
        });
    }
};

module.exports = {
    registerUser,
    verifyEmail,
    forgotPassword,
    resetPassword

};
