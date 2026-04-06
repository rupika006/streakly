require('dotenv').config();
const mongoose = require('mongoose');
const OTP = require('./models/OTP'); // Assuming the OTP model is in models/OTP.js

async function getLatestOTP() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const latestOTP = await OTP.findOne().sort({ createdAt: -1 });
    if (latestOTP) {
      console.log('LATEST_OTP:', latestOTP.otp, 'FOR:', latestOTP.email);
    } else {
      console.log('NO_OTP_FOUND');
    }
    process.exit(0);
  } catch (err) {
    console.error('ERROR:', err.message);
    process.exit(1);
  }
}

getLatestOTP();
