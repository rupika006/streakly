import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlay, FiPause, FiRotateCcw, FiCheck, FiArrowLeft, FiMinus, FiPlus } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { tasksAPI } from '../services/api';
import toast from 'react-hot-toast';
import GlassCard from '../components/common/GlassCard';

export default function FocusMode() {
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState('work'); // work, short, long
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef(null);

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const { data } = await tasksAPI.getAll({ date: today, completed: false });
        setTasks(data.tasks || []);
      } catch {
        toast.error('Failed to load tasks for focus mode.');
      } finally {
        setLoading(false);
      }
    };
    loadTasks();
  }, []);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      toast.success(mode === 'work' ? 'Time to take a break! ☕' : 'Break over! Let\'s get back to work. 💪');
      new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3').play().catch(() => {});
    }
    return () => clearInterval(timerRef.current);
  }, [isActive, timeLeft, mode]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === 'work' ? 25 * 60 : mode === 'short' ? 5 * 60 : 15 * 60);
  };

  const switchMode = (m) => {
    setMode(m);
    setIsActive(false);
    setTimeLeft(m === 'work' ? 25 * 60 : m === 'short' ? 5 * 60 : 15 * 60);
  };

  return (
    <div className="focus-container animate-fade-in" style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'var(--bg-primary)', overflowY: 'auto' }}>
      <div className="bg-grid" style={{ position: 'absolute', inset: 0, opacity: 0.5 }} />
      
      <div style={{ maxWidth: 800, width: '100%', position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40 }}>
          <button onClick={() => navigate(-1)} className="btn-ghost" style={{ fontSize: 16 }}>
            <FiArrowLeft size={18} /> Exit Focus
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            {['work', 'short', 'long'].map((m) => (
              <button 
                key={m} 
                className={`tag ${mode === m ? 'active' : ''}`} 
                onClick={() => switchMode(m)}
                style={{ textTransform: 'capitalize', padding: '8px 20px' }}
              >
                {m === 'long' ? 'Long Break' : m === 'short' ? 'Short Break' : 'Focus'}
              </button>
            ))}
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="timer-display"
          >
            {formatTime(timeLeft)}
          </motion.div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, marginBottom: 60 }}>
            <button className="btn-primary glow-indigo" onClick={toggleTimer} style={{ width: 80, height: 80, borderRadius: '50%', padding: 0 }}>
              {isActive ? <FiPause size={28} /> : <FiPlay size={28} style={{ marginLeft: 4 }} />}
            </button>
            <button className="btn-secondary" onClick={resetTimer} style={{ width: 60, height: 60, borderRadius: '50%', padding: 0 }}>
              <FiRotateCcw size={20} />
            </button>
          </div>
        </div>

        <div style={{ marginTop: 40 }}>
          <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--slate)', textTransform: 'uppercase', marginBottom: 20, textAlign: 'left' }}>
            Current Tasks
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {loading ? (
              [1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 60, borderRadius: 16 }} />)
            ) : tasks.length === 0 ? (
              <GlassCard style={{ padding: 40, textAlign: 'center' }}>
                <p style={{ color: 'var(--slate)' }}>All tasks completed! Great job. 🎉</p>
              </GlassCard>
            ) : (
              tasks.map((task) => (
                <GlassCard key={task._id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 24px' }}>
                  <div className="checkbox-custom" onClick={async () => {
                    await tasksAPI.update(task._id, { completed: true });
                    setTasks(prev => prev.filter(t => t._id !== task._id));
                    toast.success('Task completed! 🔥');
                  }}>
                    <FiCheck size={12} color="transparent" />
                  </div>
                  <div style={{ flex: 1, textAlign: 'left' }}>
                    <div style={{ fontSize: 16, fontWeight: 600 }}>{task.title}</div>
                    {task.description && <div style={{ fontSize: 13, color: 'var(--slate)' }}>{task.description}</div>}
                  </div>
                  <span className={`badge badge-${task.priority === 'high' ? 'rose' : 'indigo'}`}>{task.priority}</span>
                </GlassCard>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
