const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
require("dotenv").config();
const path = require("path"); // << MUST BE HERE

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use("/", express.static(path.join(__dirname, "..", "frontend")));

// Email templates (kept in code, no DB)
const templates = {
  selected: (name, position) =>
    `Dear ${name},\n\nWe are pleased to inform you that you have been selected for the position of ${position}.\n\nPlease reply to this email to confirm your acceptance.\n\nBest regards,\nHR Team`,
  rejected: (name, position) =>
    `Dear ${name},\n\nThank you for applying for the position of ${position}.\n\nWe regret to inform you that we have decided to move forward with other candidates.\n\nBest regards,\nHR Team`,
};

// Create nodemailer transporter
function createTransporter() {
  if (
    !process.env.SMTP_HOST ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASS
  ) {
    throw new Error(
      "Missing SMTP configuration in environment variables. See .env.example"
    );
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

// Basic validation helper
function validatePayload(body) {
  const { name, email, position, status } = body;
  if (!name || !email || !position || !status)
    return "Missing required fields.";
  // simple email regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return "Invalid email address.";
  if (!["selected", "rejected"].includes(status)) return "Invalid status.";
  return null;
}

app.post("/api/send", async (req, res) => {
  try {
    const error = validatePayload(req.body);
    if (error) return res.status(400).json({ success: false, message: error });

    const { name, email, position, status } = req.body;
    const transporter = createTransporter();

    const subject =
      status === "selected"
        ? `Offer: ${position}`
        : `Application Update: ${position}`;

    const text = templates[status](name, position);

    const mailOptions = {
      from: process.env.FROM_EMAIL || process.env.SMTP_USER,
      to: email,
      subject,
      text,
    };

    const info = await transporter.sendMail(mailOptions);

    res.json({ success: true, message: "Email sent", info });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Failed to send email",
      error: err.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
