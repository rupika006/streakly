import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tasksAPI, progressAPI } from '../services/api';
import { FiZap, FiCheckSquare, FiTarget, FiAward, FiTrendingUp, FiArrowRight, FiCalendar, FiClock, FiStar, FiChevronRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import GlassCard from '../components/common/GlassCard';
import ProgressRing from '../components/common/ProgressRing';
import CalendarPreview from '../components/common/CalendarPreview';
import { format } from 'date-fns';

const motivationalQuotes = [
  "You're doing great! Keep the momentum going. 🔥",
  "Small steps lead to big results. 💪",
  "Stay focused, stay consistent. ⚡",
  "Your future self will thank you. 🌟",
  "Consistency is the key to mastery. 🔑"
];

function StatCard({ icon, label, value, sub, color, delay }) {
  return (
    <GlassCard delay={delay} className="stat-card" style={{ borderLeft: `4px solid ${color}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <div style={{ fontSize: 20 }}>{icon}</div>
        <span className="stat-label">{label}</span>
      </div>
      <div className="stat-value" style={{ color }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--slate)', marginTop: 4 }}>{sub}</div>}
    </GlassCard>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [allTasks, setAllTasks] = useState([]); // For calendar status
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quote] = useState(motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]);

  useEffect(() => {
    const load = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const results = await Promise.allSettled([
          tasksAPI.getAll({ date: today }),
          tasksAPI.getAll({}),
          progressAPI.get({ range: '7' }),
        ]);
        
        if (results[0].status === 'fulfilled') setTasks(results[0].value.data.tasks || []);
        if (results[1].status === 'fulfilled') setAllTasks(results[1].value.data.tasks || []);
        if (results[2].status === 'fulfilled') setProgress(results[2].value.data);
        
        // Log any individual failures
        results.forEach((r, i) => {
          if (r.status === 'rejected') console.warn(`[Dashboard] API call ${i} failed:`, r.reason?.message);
        });
      } catch (err) {
        console.error('[Dashboard] Failed to load data:', err);
        toast.error('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const todayTasks = tasks.filter((t) => t.category === 'daily');
  const completedToday = todayTasks.filter((t) => t.completed).length;
  const totalToday = todayTasks.length;
  const completionPct = totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 0;

  const toggleTask = async (task) => {
    try {
      const { data } = await tasksAPI.update(task._id, { completed: !task.completed });
      setTasks((prev) => prev.map((t) => t._id === task._id ? data.task : t));
      setAllTasks((prev) => prev.map((t) => t._id === task._id ? data.task : t));
      if (data.newReward) toast.success(`🏆 Reward unlocked! Total tasks completed!`);
      if (data.completionRate === 100) toast.success('🎉 All tasks done for today!');
    } catch {
      toast.error('Failed to update task.');
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 40 }}>
        <div className="skeleton" style={{ height: 40, width: 300, marginBottom: 40 }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24 }}>
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 160 }} />)}
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }} className="animate-slide-up">
      {/* Welcome Header */}
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-1px', marginBottom: 8 }}>
          Welcome back, <span className="text-gradient">{user?.name}</span> ✨
        </h1>
        <p style={{ color: 'var(--slate)', fontSize: 16, fontWeight: 500 }}>{quote}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          {/* Today Focus Card (Main Feature) */}
          <GlassCard className="glass-premium" style={{ padding: 0 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 0 }}>
              <div style={{ 
                background: 'rgba(99, 102, 241, 0.05)', 
                padding: 40, 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center',
                borderRight: '1px solid var(--border-color)'
              }}>
                <ProgressRing percentage={completionPct} size={140} strokeWidth={12} />
                <div style={{ marginTop: 20, textAlign: 'center' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--slate)', textTransform: 'uppercase' }}>Daily Goal</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>{completedToday}/{totalToday} Tasks</div>
                </div>
              </div>
              <div style={{ padding: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                  <h2 style={{ fontSize: 20, fontWeight: 800 }}>Today's Focus</h2>
                  <Link to="/tasks" className="tag active" style={{ textDecoration: 'none' }}>
                    Manage Tasks <FiChevronRight size={14} />
                  </Link>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {todayTasks.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '20px 0' }}>
                      <p style={{ color: 'var(--slate)', fontSize: 15 }}>No tasks planned for today.</p>
                      <Link to="/tasks" className="btn-primary" style={{ marginTop: 12, padding: '8px 20px', fontSize: 14 }}>Create Task</Link>
                    </div>
                  ) : (
                    todayTasks.slice(0, 3).map((task) => (
                      <div 
                        key={task._id} 
                        className="glass" 
                        style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}
                        onClick={() => toggleTask(task)}
                      >
                        <div className={`checkbox-custom ${task.completed ? 'checked' : ''}`}>
                          {task.completed && <FiCheckSquare size={12} color="white" />}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ 
                            fontSize: 15, 
                            fontWeight: 600, 
                            color: task.completed ? 'var(--slate)' : 'var(--text-primary)',
                            textDecoration: task.completed ? 'line-through' : 'none'
                          }}>
                            {task.title}
                          </div>
                        </div>
                        <span className={`badge badge-${task.priority === 'high' ? 'rose' : 'indigo'}`}>{task.priority}</span>
                      </div>
                    ))
                  )}
                  {todayTasks.length > 3 && (
                    <Link to="/tasks" style={{ textAlign: 'center', color: 'var(--indigo)', fontWeight: 600, fontSize: 14, textDecoration: 'none', marginTop: 8 }}>
                      + {todayTasks.length - 3} more tasks
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Quick Stats Section */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
            <StatCard icon="🔥" label="Current Streak" value={`${user?.streakCount || 0} days`} sub={`Your best is ${user?.longestStreak || 0} days`} color="var(--amber)" delay={0.1} />
            <StatCard icon="⚡" label="Habit Score" value={`${user?.habitScore || 0}`} sub="Total experience gained" color="var(--indigo)" delay={0.2} />
          </div>
        </div>

        {/* Sidebar Widgets */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Calendar Widget */}
          <GlassCard delay={0.3} style={{ padding: '24px' }}>
            <CalendarPreview tasks={allTasks} />
          </GlassCard>

          {/* Quick Actions */}
          <GlassCard delay={0.4} style={{ padding: '24px' }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 20 }}>Quick Tools</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Link to="/focus" className="nav-item glass" style={{ background: 'rgba(244, 63, 94, 0.1)', color: 'var(--rose)', borderColor: 'rgba(244, 63, 94, 0.2)' }}>
                <FiClock size={16} /> Focus Mode
              </Link>
              <Link to="/analytics" className="nav-item glass">
                <FiTrendingUp size={16} /> Performance
              </Link>
              <Link to="/goals" className="nav-item glass">
                <FiTarget size={16} /> Active Goals
              </Link>
              <Link to="/rewards" className="nav-item glass">
                 <FiAward size={16} /> My Rewards
              </Link>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
