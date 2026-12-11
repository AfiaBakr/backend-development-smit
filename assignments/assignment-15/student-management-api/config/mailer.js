const nodemailer = require("nodemailer");

// Reusable SMTP transporter (Gmail with App Password, as taught in class)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Reusable email function.
 * @param {{to: string, subject: string, text?: string, html?: string}} options
 */
const sendEmail = async ({ to, subject, text, html }) => {
  return transporter.sendMail({
    from: `"Student Portal" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text,
    html,
  });
};

/** Welcome email sent automatically after successful registration. */
const sendWelcomeEmail = async (student) => {
  const subject = "Welcome to Student Portal";
  const text =
    `Hello ${student.name},\n\n` +
    `Welcome to Student Portal! Your account has been created successfully.\n` +
    `Enrolled course: ${student.course}\n\n` +
    `Regards,\nStudent Portal Team`;
  const html = `
    <h2>Hello ${student.name}!</h2>
    <p>Welcome to Student Portal. Your account has been created successfully.</p>
    <p><strong>Course:</strong> ${student.course}</p>
    <p>Regards,<br/>Student Portal Team</p>`;
  return sendEmail({ to: student.email, subject, text, html });
};

module.exports = { transporter, sendEmail, sendWelcomeEmail };
