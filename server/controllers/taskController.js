const Task = require('../models/Task');
const Progress = require('../models/Progress');
const Reward = require('../models/Reward');

// Helper to recalculate progress
const updateProgress = async (userId, category) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const tasks = await Task.find({ user: userId, category, createdAt: { $gte: today, $lt: tomorrow } });
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

  await Progress.findOneAndUpdate(
    { user: userId, date: today, category },
    { tasksCompleted: completed, tasksTotal: total, completionRate: rate },
    { upsert: true, new: true }
  );
  return rate;
};

// ─── GET ALL TASKS ────────────────────────────────────────────────────────────
exports.getTasks = async (req, res, next) => {
  try {
    const { category, completed, date } = req.query;
    const filter = { user: req.user._id };

    if (category) filter.category = category;
    if (completed !== undefined) filter.completed = completed === 'true';
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      filter.createdAt = { $gte: start, $lt: end };
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: tasks.length, tasks });
  } catch (error) {
    next(error);
  }
};

// ─── CREATE TASK ──────────────────────────────────────────────────────────────
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, category, priority, dueDate, color, tags } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Task title is required.' });

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      category: category || 'daily',
      priority: priority || 'medium',
      dueDate,
      color: color || 'blue',
      tags,
    });

    res.status(201).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

// ─── UPDATE TASK ──────────────────────────────────────────────────────────────
exports.updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    if (task.locked) return res.status(403).json({ success: false, message: 'Task is locked and cannot be modified.' });

    Object.assign(task, req.body);
    if (req.body.completed && !task.completedAt) task.completedAt = new Date();
    if (!req.body.completed) task.completedAt = null;
    await task.save();

    // Check for reward unlock (all daily tasks done)
    const rate = await updateProgress(req.user._id, task.category);
    let reward = null;
    let streakUpdated = false;

    if (rate === 100) {
      const riddle = Reward.getRandomRiddle();
      reward = await Reward.create({
        user: req.user._id,
        type: 'riddle',
        title: '🎉 All tasks complete!',
        description: 'You completed all your tasks. Here is your reward!',
        riddle: { question: riddle.question, answer: riddle.answer },
      });

      // Update Streak and Habit Score if not already updated today
      const userObj = await require('../models/User').findById(req.user._id);
      const now = new Date();
      const lastActive = userObj.lastActive;
      const todayString = now.toISOString().split('T')[0];
      const lastActiveString = lastActive ? new Date(lastActive).toISOString().split('T')[0] : '';
      
      if (todayString !== lastActiveString) {
        userObj.streakCount += 1;
        if (userObj.streakCount > userObj.longestStreak) {
          userObj.longestStreak = userObj.streakCount;
        }
        userObj.habitScore += 10; // Boost score
        userObj.lastActive = now;
        await userObj.save();
        streakUpdated = true;
      }
    }

    res.status(200).json({ success: true, task, completionRate: rate, newReward: reward });
  } catch (error) {
    next(error);
  }
};

// ─── DELETE TASK ──────────────────────────────────────────────────────────────
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    await updateProgress(req.user._id, task.category);
    res.status(200).json({ success: true, message: 'Task deleted.' });
  } catch (error) {
    next(error);
  }
};

// ─── LOCK TASKS FOR DATE ──────────────────────────────────────────────────────
exports.lockTasks = async (req, res, next) => {
  try {
    const { date } = req.body;
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    await Task.updateMany(
      { user: req.user._id, createdAt: { $gte: start, $lt: end } },
      { locked: true }
    );

    res.status(200).json({ success: true, message: 'Tasks locked successfully.' });
  } catch (error) {
    next(error);
  }
};
