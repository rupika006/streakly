const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true },
    tasksCompleted: { type: Number, default: 0 },
    tasksTotal: { type: Number, default: 0 },
    completionRate: { type: Number, default: 0 },
    category: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly'],
      default: 'daily',
    },
    streakMaintained: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Compound index to ensure one record per user per date per category
progressSchema.index({ user: 1, date: 1, category: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
