const Progress = require('../models/Progress');
const Task = require('../models/Task');

exports.getProgress = async (req, res, next) => {
  try {
    const { range = '7', category } = req.query;
    const days = parseInt(range);
    const from = new Date();
    from.setDate(from.getDate() - days);
    from.setHours(0, 0, 0, 0);

    const filter = { user: req.user._id, date: { $gte: from } };
    if (category) filter.category = category;

    const records = await Progress.find(filter).sort({ date: 1 });

    // Aggregate by category
    const categoryStats = await Progress.aggregate([
      { $match: { user: req.user._id, date: { $gte: from } } },
      {
        $group: {
          _id: '$category',
          avgCompletion: { $avg: '$completionRate' },
          totalCompleted: { $sum: '$tasksCompleted' },
          totalTasks: { $sum: '$tasksTotal' },
        },
      },
    ]);

    // Task completion by day (for charts)
    const dailyData = records.map((r) => ({
      date: r.date,
      completionRate: r.completionRate,
      tasksCompleted: r.tasksCompleted,
      tasksTotal: r.tasksTotal,
      category: r.category,
    }));

    // Scatter data (hour vs completion rate simulation based on task creation)
    const tasks = await Task.find({ user: req.user._id, completed: true, createdAt: { $gte: from } });
    const scatterData = tasks.map((t) => ({
      x: new Date(t.createdAt).getHours(),
      y: 1,
    }));

    res.status(200).json({
      success: true,
      dailyProgress: dailyData,
      categoryStats,
      scatterData,
    });
  } catch (error) {
    next(error);
  }
};

exports.getCalendarData = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const m = parseInt(month) - 1;
    const y = parseInt(year);
    const from = new Date(y, m, 1);
    const to = new Date(y, m + 1, 0, 23, 59, 59);

    const progress = await Progress.find({
      user: req.user._id,
      date: { $gte: from, $lte: to },
      category: 'daily',
    });

    // Also get tasks with dueDate for color coding
    const tasks = await Task.find({
      user: req.user._id,
      dueDate: { $gte: from, $lte: to },
    });

    // Build calendar day map
    const calendarMap = {};
    progress.forEach((p) => {
      const key = new Date(p.date).toISOString().split('T')[0];
      calendarMap[key] = {
        completionRate: p.completionRate,
        status: p.completionRate === 100 ? 'green' : p.completionRate > 0 ? 'yellow' : 'red',
      };
    });

    tasks.forEach((t) => {
      if (t.dueDate) {
        const key = new Date(t.dueDate).toISOString().split('T')[0];
        if (!calendarMap[key]) calendarMap[key] = {};
        if (t.priority === 'high') calendarMap[key].important = true;
      }
    });

    res.status(200).json({ success: true, calendarMap });
  } catch (error) {
    next(error);
  }
};
