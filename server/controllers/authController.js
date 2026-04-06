const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const OTP = require('../models/OTP');
const { sendOTPEmail, sendPasswordResetEmail } = require('../utils/email');

// ─── Generate JWT ─────────────────────────────────────────────────────────────
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// ─── Generate 6-digit OTP ─────────────────────────────────────────────────────
const generateOTP = () => String(Math.floor(100000 + Math.random() * 900000));

// ─── SIGNUP ───────────────────────────────────────────────────────────────────
exports.signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: 'All fields are required.' });

    if (password.length < 6)
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });

    const existing = await User.findOne({ email });
    if (existing && existing.isVerified)
      return res.status(409).json({ success: false, message: 'Email already registered.' });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Auto-verify the user immediately to bypass OTP completely
    let user = existing;
    if (!user) {
      user = await User.create({ name, email, password: hashedPassword, isVerified: true });
    } else {
      user.name = name;
      user.password = hashedPassword;
      user.isVerified = true;
      await user.save();
    }

    // Clean up any stray OTPs just in case
    await OTP.deleteMany({ email });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to Streakly 🎉',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        streakCount: user.streakCount || 0,
        longestStreak: user.longestStreak || 0,
        habitScore: user.habitScore || 0,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── VERIFY OTP ───────────────────────────────────────────────────────────────
exports.verifyOTP = async (req, res, next) => {
  try {
    const { email, code } = req.body;

    if (!email || !code)
      return res.status(400).json({ success: false, message: 'Email and OTP code are required.' });

    const otpRecord = await OTP.findOne({ email, used: false }).sort({ createdAt: -1 });

    if (!otpRecord)
      return res.status(400).json({ success: false, message: 'OTP not found. Please request a new one.' });

    if (new Date() > otpRecord.expiresAt)
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });

    if (otpRecord.code !== String(code))
      return res.status(400).json({ success: false, message: 'Invalid OTP code.' });

    // Mark OTP as used
    otpRecord.used = true;
    await otpRecord.save();

    // Activate user
    const user = await User.findOneAndUpdate(
      { email },
      { isVerified: true },
      { new: true }
    );

    if (!user)
      return res.status(404).json({ success: false, message: 'User not found.' });

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Email verified successfully! Welcome to Streakly 🎉',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        streakCount: user.streakCount || 0,
        longestStreak: user.longestStreak || 0,
        habitScore: user.habitScore || 0,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── RESEND OTP ───────────────────────────────────────────────────────────────
exports.resendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success: false, message: 'No account found with this email.' });
    if (user.isVerified) return res.status(400).json({ success: false, message: 'Account already verified.' });

    await OTP.deleteMany({ email });

    const code = generateOTP();
    await OTP.create({ email, code, expiresAt: new Date(Date.now() + 5 * 60 * 1000) });
    await sendOTPEmail(email, code, user.name);

    res.status(200).json({ success: true, message: 'New OTP sent to your email.' });
  } catch (error) {
    next(error);
  }
};

// ─── LOGIN ────────────────────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required.' });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });

    if (!user.isVerified)
      return res.status(403).json({
        success: false,
        message: 'Please verify your email before logging in.',
        needsVerification: true,
        email,
      });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });

    // Update streak logic (Reset if missed)
    const now = new Date();
    const lastActive = user.lastActive;
    if (lastActive) {
      const daysSince = Math.floor((now - lastActive) / (1000 * 60 * 60 * 24));
      if (daysSince > 1) {
        user.streakCount = 0; // Reset streak if a day was missed
      }
    }
    user.lastActive = now;
    await user.save();

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Welcome back! 🎉',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        streakCount: user.streakCount || 0,
        longestStreak: user.longestStreak || 0,
        habitScore: user.habitScore || 0,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── GET ME ───────────────────────────────────────────────────────────────────
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// ─── FORGOT PASSWORD ──────────────────────────────────────────────────────────
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user)
      return res.status(200).json({ success: true, message: 'If an account exists, a reset link has been sent.' });

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    await sendPasswordResetEmail(email, resetToken, user.name);

    res.status(200).json({ success: true, message: 'Password reset link sent to your email.' });
  } catch (error) {
    next(error);
  }
};

// ─── RESET PASSWORD ───────────────────────────────────────────────────────────
exports.resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user)
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });

    user.password = await bcrypt.hash(password, 12);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.status(200).json({ success: true, message: 'Password reset successfully! You can now log in.' });
  } catch (error) {
    next(error);
  }
};
