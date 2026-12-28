const bcrypt = require("bcrypt");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const transporter = require("../config/mailer");
const cloudinary = require("../config/cloudinary");

const FIFTEEN_MINUTES = 15 * 60 * 1000;

// SHA-256 hash of a token
const hashToken = (token) =>
    crypto.createHash("sha256").update(token).digest("hex");

// Stop a user's name from being read as HTML inside the email
const escapeHtml = (text) =>
    text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const uploadToCloudinary = (buffer) =>
    new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
            { folder: "profile-images", resource_type: "image" },
            (error, result) => {
                if (error) reject(error);
                else resolve(result);
            }
        ).end(buffer);
    });


// Register User
const registerUser = async (req, res) => {
    let image;
    let user;

    try {
        const { name, password } = req.body;
        const email = req.body.email.toLowerCase();

        if (!req.file) {
            return res.status(400).json({ message: "Profile image is required" });
        }

        // Check existing user before uploading the image
        if (await User.findOne({ email })) {
            return res.status(409).json({ message: "Email already registered" });
        }

        image = await uploadToCloudinary(req.file.buffer);

        const verificationToken = crypto.randomBytes(32).toString("hex");

        user = await User.create({
            name,
            email,
            password: await bcrypt.hash(password, 12),
            profileImage: image.secure_url,
            isVerified: false,
            verificationToken: hashToken(verificationToken),
            verificationTokenExpiry: Date.now() + FIFTEEN_MINUTES
        });

        const verificationLink =
            `${process.env.BASE_URL}/api/auth/verify/${verificationToken}`;

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Verify Your Email",
            html: `
                <h2>Hello ${escapeHtml(name)}!</h2>
                <p>Thank you for registering.</p>
                <p><a href="${verificationLink}">Verify My Email</a></p>
                <p>This link expires in 15 minutes.</p>
            `
        });

        res.status(201).json({
            message: "Registration successful. Please check your email."
        });

    } catch (error) {
        console.log("Registration Error:", error.message);

        // Undo the half-finished registration so the user can try again
        if (user) await user.deleteOne().catch(() => {});
        if (image) await cloudinary.uploader.destroy(image.public_id).catch(() => {});

        // 11000 = MongoDB duplicate key (two requests at the same moment)
        if (error.code === 11000) {
            return res.status(409).json({ message: "Email already registered" });
        }

        res.status(500).json({ message: "Registration failed" });
    }
};


// Verify Email
const verifyEmail = async (req, res) => {
    try {
        // Find and update in one step, so a token works only once
        const result = await User.updateOne(
            {
                verificationToken: hashToken(req.params.token),
                verificationTokenExpiry: { $gt: new Date() }
            },
            {
                $set: { isVerified: true },
                $unset: { verificationToken: 1, verificationTokenExpiry: 1 }
            }
        );

        if (result.matchedCount === 0) {
            return res.status(400).json({ message: "Invalid or expired token" });
        }

        res.status(200).json({ message: "Email verified successfully" });

    } catch (error) {
        console.log("Verification Error:", error.message);
        res.status(500).json({ message: "Email verification failed" });
    }
};
// Resend Verification Email
const resendVerification = async (req, res) => {
    const genericReply = { message: "Send verifiaction token in your account, check your email." };

    try {
        const email = req.body?.email;

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({ message: "Email is required" });
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() });

        console.log("Email searched:", email.trim().toLowerCase());
        console.log("User found:", !!user, "| isVerified:", user?.isVerified);

        if (user && !user.isVerified) {
            const verificationToken = crypto.randomBytes(32).toString("hex");

            user.verificationToken = hashToken(verificationToken);
            user.verificationTokenExpiry = Date.now() + FIFTEEN_MINUTES;
            await user.save();

            transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: user.email,
                subject: "Your New Verification Token",
                text: `Your new verification token is:\n\n${verificationToken}\n\nIt expires in 15 minutes.`
            }).catch((error) => console.log("Resend Email Error:", error.message));

            // transporter.sendMail({
            //     from: process.env.EMAIL_USER,
            //     to: user.email,
            //     subject: "Verify Your Email",
            //     html: `
            //         <h2>Hello ${escapeHtml(user.name)}!</h2>
            //         <p><a href="${process.env.BASE_URL}/api/auth/verify/${verificationToken}">Verify My Email</a></p>
            //         <p>This link expires in 15 minutes.</p>
            //     `
            // }).catch((error) => console.log("Resend Email Error:", error.message));
        }

        res.status(200).json(genericReply);

    } catch (error) {
        console.log("Resend Error:", error.message);
        res.status(200).json(genericReply);
    }
};


// Login
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email: String(email).toLowerCase() });

        if (!user || !(await bcrypt.compare(String(password), user.password))) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        if (!user.isVerified) {
            return res.status(403).json({ message: "Email not verified" });
        }

        const accessToken = jwt.sign(
            { userId: user.id, role: user.role, type: "access" },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: "15m" }
        );

        res.status(200).json({ message: "Login successful", accessToken });

    } catch (error) {
        console.log("Login Error:", error.message);
        res.status(500).json({ message: "Login failed" });
    }
};


// Forgot Password
const forgotPassword = async (req, res) => {
    // Same reply whether or not the email is registered
    const genericReply = { message: "If the account exists, a reset email will be sent." };

    try {
        const email = req.body?.email;

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({ message: "Email is required" });
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() });

        if (user) {
            const resetToken = crypto.randomBytes(32).toString("hex");

            user.resetPasswordToken = hashToken(resetToken);
            user.resetPasswordExpiry = Date.now() + FIFTEEN_MINUTES;
            await user.save();

            // No "await": the reply does not wait for the email, so response
            // time and email errors do not reveal that the account exists
            transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: user.email,
                subject: "Password Reset Request",
                text: `Your password reset token is:\n\n${resetToken}\n\n` +
                    `Send your newPassword to POST ${process.env.BASE_URL}/api/auth/reset-password/<token>\n` +
                    "The token expires in 15 minutes."
            }).catch((error) => console.log("Reset Email Error:", error.message));
        }

        res.status(200).json(genericReply);

    } catch (error) {
        console.log("Forgot Password Error:", error.message);
        res.status(200).json(genericReply);
    }
};


// Reset Password
const resetPassword = async (req, res) => {
    try {
        const newPassword = req.body?.newPassword;

        // bcrypt only reads the first 72 bytes
        if (typeof newPassword !== "string" || newPassword.length < 8 ||
            Buffer.byteLength(newPassword) > 72) {
            return res.status(400).json({ message: "Password must be 8 to 72 characters" });
        }

        const validToken = {
            resetPasswordToken: hashToken(req.params.token),
            resetPasswordExpiry: { $gt: new Date() }
        };

        if (!(await User.exists(validToken))) {
            return res.status(400).json({ message: "Invalid or expired token" });
        }

        // The token is checked again while updating, so it cannot be used twice
        const result = await User.updateOne(validToken, {
            $set: { password: await bcrypt.hash(newPassword, 12) },
            $unset: { resetPasswordToken: 1, resetPasswordExpiry: 1 }
        });

        if (result.matchedCount === 0) {
            return res.status(400).json({ message: "Invalid or expired token" });
        }

        res.status(200).json({ message: "Password reset successfully" });

    } catch (error) {
        console.log("Reset Password Error:", error.message);
        res.status(500).json({ message: "Password reset failed" });
    }
};

module.exports = {
    registerUser,
    verifyEmail,
    resendVerification,
    loginUser,
    forgotPassword,
    resetPassword
};
