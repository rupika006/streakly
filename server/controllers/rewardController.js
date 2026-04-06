const Reward = require('../models/Reward');

exports.getRewards = async (req, res, next) => {
  try {
    const rewards = await Reward.find({ user: req.user._id }).sort({ unlockedAt: -1 });
    res.status(200).json({ success: true, count: rewards.length, rewards });
  } catch (error) {
    next(error);
  }
};

exports.solveRiddle = async (req, res, next) => {
  try {
    const { answer } = req.body;
    const reward = await Reward.findOne({ _id: req.params.id, user: req.user._id });

    if (!reward) return res.status(404).json({ success: false, message: 'Reward not found.' });
    if (reward.riddle.solved) return res.status(400).json({ success: false, message: 'Already solved!' });

    const correct =
      answer.trim().toLowerCase() === reward.riddle.answer.trim().toLowerCase();

    if (correct) {
      reward.riddle.solved = true;
      reward.points += 20;
      await reward.save();
    }

    res.status(200).json({
      success: true,
      correct,
      answer: correct ? reward.riddle.answer : null,
      message: correct ? '🎉 Correct! Well done!' : '❌ Not quite. Try again!',
      points: correct ? reward.points : null,
    });
  } catch (error) {
    next(error);
  }
};
