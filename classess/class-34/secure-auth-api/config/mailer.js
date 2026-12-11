// Step 5: Create config/mailer.js

const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});
transporter.verify((error, success) => {
    if (error) {
        console.log("Email Configuration Error:", error.message);
    } else {
        console.log("Email Server Ready:", success);
    }
});
module.exports = transporter;