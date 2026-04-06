const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Send OTP verification email
 */
const sendOTPEmail = async (toEmail, otp, name = 'User') => {
  try {
    console.log("📧 Sending OTP to:", toEmail);

    const mailOptions = {
      from: `"Streakly ⚡" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: 'Your Streakly Verification Code',
      html: `
        <h2>Hello, ${name} 👋</h2>
        <p>Your OTP is:</p>
        <h1>${otp}</h1>
        <p>This code expires in 5 minutes.</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    console.log("✅ OTP Email Sent Successfully");

  } catch (error) {
    console.error("❌ Email Error:", error);
  }
};

/**
 * Send password reset email
 */
const sendPasswordResetEmail = async (toEmail, resetToken, name = 'User') => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

  const mailOptions = {
    from: `"Streakly ⚡" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Reset Your Streakly Password',
    html: `
      <h2>Password Reset</h2>
      <p>Hello ${name},</p>
      <p>Click below to reset your password:</p>
      <a href="${resetUrl}">Reset Password</a>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendOTPEmail, sendPasswordResetEmail };
