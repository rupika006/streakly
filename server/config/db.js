const mongoose = require('mongoose');

const connectDB = async (retries = 3) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const conn = await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10,
      });
      console.log(`[DB] MongoDB Atlas connected: ${conn.connection.host}`);

      // Connection event listeners for stability monitoring
      mongoose.connection.on('error', (err) => {
        console.error('[DB] Connection error:', err.message);
      });
      mongoose.connection.on('disconnected', () => {
        console.warn('[DB] Disconnected from MongoDB');
      });
      mongoose.connection.on('reconnected', () => {
        console.log('[DB] Reconnected to MongoDB');
      });

      return; // success — exit loop
    } catch (error) {
      console.error(`[DB] Connection attempt ${attempt}/${retries} failed: ${error.message}`);
      if (attempt === retries) {
        console.error('[DB] All connection attempts exhausted. Exiting.');
        process.exit(1);
      }
      // Wait before retrying (exponential backoff)
      const waitMs = attempt * 2000;
      console.log(`[DB] Retrying in ${waitMs / 1000}s...`);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
};

module.exports = connectDB;
