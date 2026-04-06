const mongoose = require('mongoose');

const riddlePool = [
  { question: "What has keys but can't open locks?", answer: "A keyboard" },
  { question: "The more you take, the more you leave behind. What am I?", answer: "Footsteps" },
  { question: "I speak without a mouth and hear without ears. What am I?", answer: "An echo" },
  { question: "What comes once in a minute, twice in a moment, but never in a thousand years?", answer: "The letter M" },
  { question: "I have cities, but no houses live there. I have mountains, but no trees grow there. What am I?", answer: "A map" },
  { question: "The more you have of me, the less you see. What am I?", answer: "Darkness" },
  { question: "I run but never walk, I have a mouth but never talk. What am I?", answer: "A river" },
  { question: "What has hands but can't clap?", answer: "A clock" },
  { question: "I am not alive, but I grow. I don't have lungs, but I need air. What am I?", answer: "Fire" },
  { question: "What can travel around the world while staying in a corner?", answer: "A stamp" },
];

const rewardSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['riddle', 'badge', 'achievement'],
      default: 'riddle',
    },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    riddle: {
      question: { type: String },
      answer: { type: String },
      solved: { type: Boolean, default: false },
    },
    badge: { type: String, default: '' },
    unlockedAt: { type: Date, default: Date.now },
    triggerEvent: { type: String, default: 'task_completion' },
    points: { type: Number, default: 10 },
  },
  { timestamps: true }
);

rewardSchema.statics.getRiddlePool = function () {
  return riddlePool;
};

rewardSchema.statics.getRandomRiddle = function () {
  return riddlePool[Math.floor(Math.random() * riddlePool.length)];
};

module.exports = mongoose.model('Reward', rewardSchema);
