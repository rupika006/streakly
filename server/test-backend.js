require('dotenv').config();
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');

async function testBackend() {
  console.log('--- TEST START ---');
  
  // 1. Test Database
  try {
    console.log('Testing MongoDB connection...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected successfully');
    
    // Clear the specific user they might be testing with if it exists (for a clean slate)
    const User = require('./models/User');
    const OTP = require('./models/OTP');
    if (User && OTP) {
      await User.deleteMany({ email: 'kacyykacy@gmail.com' });
      await OTP.deleteMany({ email: 'kacyykacy@gmail.com' });
      await User.deleteMany({ email: process.env.EMAIL_USER });
      await OTP.deleteMany({ email: process.env.EMAIL_USER });
      console.log('✅ Cleared test user from DB to prevent "User already exists" errors');
    }
  } catch (err) {
    console.error('❌ MongoDB Test Failed:', err.message);
  }

  // 2. Test Email
  try {
    console.log('\nTesting Nodemailer...');
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    
    await transporter.verify();
    console.log('✅ Nodemailer verified credentials successfully');
  } catch (err) {
    console.error('❌ Nodemailer Test Failed:', err.message);
    if (err.message.includes('Invalid login')) {
      console.error('>> The App Password or Email in .env is incorrect.');
    }
  }
  
  console.log('--- TEST END ---');
  process.exit(0);
}

testBackend();
