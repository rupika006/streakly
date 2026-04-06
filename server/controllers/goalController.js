const Goal = require('../models/Goal');

exports.getGoals = async (req, res, next) => {
  try {
    const { status, category } = req.query;
    const filter = { user: req.user._id };
    if (status) filter.status = status;
    if (category) filter.category = category;

    const goals = await Goal.find(filter).sort({ targetDate: 1 });
    res.status(200).json({ success: true, count: goals.length, goals });
  } catch (error) {
    next(error);
  }
};

exports.createGoal = async (req, res, next) => {
  try {
    const { title, description, targetDate, category, milestones } = req.body;
    if (!title || !targetDate)
      return res.status(400).json({ success: false, message: 'Title and target date are required.' });

    const goal = await Goal.create({
      user: req.user._id,
      title,
      description,
      targetDate,
      category: category || 'personal',
      milestones: milestones || [],
    });

    res.status(201).json({ success: true, goal });
  } catch (error) {
    next(error);
  }
};

exports.updateGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });

    res.status(200).json({ success: true, goal });
  } catch (error) {
    next(error);
  }
};

exports.deleteGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });

    res.status(200).json({ success: true, message: 'Goal deleted.' });
  } catch (error) {
    next(error);
  }
};
