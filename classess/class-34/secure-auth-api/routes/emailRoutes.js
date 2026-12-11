// routes/emailRoutes.js
const express = require("express");
const transporter = require("../config/mailer");

const router = express.Router();

// POST: Send Email
router.post("/send", async (req, res) => {

    try {
        const { to, subject, message } = req.body;

        // Check required fields
        if (!to || !subject || !message) {
            return res.status(400).json({
                message: "Please provide all fields"
            });
        }

        // Email details
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: to,
            subject: subject,
            text: message
        };

        // Send email
        const info = await transporter.sendMail(mailOptions);

        res.status(200).json({
            message: "Email sent successfully!",
            messageId: info.messageId
        });

    } catch (error) {
        console.log("Email Error:", error.message);

        res.status(500).json({
            message: "Email sending failed",
            error: error.message
        });
    }
});

module.exports = router;
