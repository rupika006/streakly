import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2, FiLock, FiCheck, FiX, FiFilter, FiCpu, FiCalendar, FiClock, FiAlertCircle } from 'react-icons/fi';
import { tasksAPI } from '../services/api';
import { format, formatDistanceToNow, isPast, isToday, addDays } from 'date-fns';
import GlassCard from '../components/common/GlassCard';

const CATEGORIES = ['daily', 'weekly', 'monthly', 'yearly'];
const PRIORITIES = ['low', 'medium', 'high'];

const SMART_TEMPLATES = [
  { id: 'exam', label: '📖 Study for Exam', tasks: ['Review major concepts', 'Practice 10 mock questions', 'Create formula sheet', 'Summarize key chapters'] },
  { id: 'coding', label: '💻 Coding Sprint', tasks: ['Complete 2 LeetCode problems', 'Refactor existing code', 'Read documentation for new tool', 'Fix 3 minor bugs'] },
  { id: 'project', label: '📁 New Project', tasks: ['Define project scope', 'Create wireframes/mockups', 'Setup initial boilerplate', 'Draft project readme'] },
  { id: 'health', label: '🌿 Health Reset', tasks: ['Drink 2.5L of water', '30 min physical activity', 'Meditate for 10 minutes', 'Sleep by 11:30 PM'] }
];

function SmartGeneratorModal({ onGenerate, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div className="modal-box" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 12 }}>Smart Task Generator</h2>
        <p style={{ color: 'var(--slate)', fontSize: 14, marginBottom: 24 }}>What would you like to improve today? Select a template to auto-generate tasks.</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {SMART_TEMPLATES.map(t => (
            <button key={t.id} className="nav-item glass" onClick={() => onGenerate(t.tasks)} style={{ textAlign: 'left', padding: '16px', flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
              <span style={{ fontWeight: 700 }}>{t.label}</span>
              <span style={{ fontSize: 11, color: 'var(--slate)' }}>{t.tasks.length} tasks</span>
            </button>
          ))}
        </div>
        <button className="btn-secondary" onClick={onClose} style={{ width: '100%', marginTop: 24 }}>Cancel</button>
      </motion.div>
    </div>
  );
}

function AddTaskModal({ onAdd, onClose }) {
  const [form, setForm] = useState({ title: '', description: '', category: 'daily', priority: 'medium', color: 'blue', dueDate: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Task title is required.'); return; }
    setLoading(true);
    try {
      const { data } = await tasksAPI.create(form);
      onAdd(data.task);
      toast.success('Task added! ✅');
      onClose();
    } catch { toast.error('Failed to add task.'); } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div className="modal-box" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24 }}>Add New Task</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="input-group">
            <label className="input-label">Task Title</label>
            <input className="input" type="text" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} placeholder="e.g. Master React Hooks" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="input-group">
              <label className="input-label">Category</label>
              <select className="input" value={form.category} onChange={(e) => setForm({...form, category: e.target.value})}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Priority</label>
              <select className="input" value={form.priority} onChange={(e) => setForm({...form, priority: e.target.value})}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Deadline (Date & Time)</label>
            <input className="input" type="datetime-local" value={form.dueDate} onChange={(e) => setForm({...form, dueDate: e.target.value})} style={{ colorScheme: 'dark' }} />
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
            <button type="button" className="btn-secondary" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>{loading ? 'Adding...' : 'Add Task'}</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showSmart, setShowSmart] = useState(false);
  const [activeCategory, setActiveCategory] = useState('daily');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await tasksAPI.getAll({ category: activeCategory });
      setTasks(data.tasks || []);
    } catch { toast.error('Failed to load tasks.'); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [activeCategory]);

  const toggleTask = async (task) => {
    try {
      const { data } = await tasksAPI.update(task._id, { completed: !task.completed });
      setTasks(prev => prev.map(t => t._id === task._id ? data.task : t));
      if (data.newReward) toast.success('🎉 Achievement unlocked!');
    } catch { toast.error('Failed to update task.'); }
  };

  const generateSmartTasks = async (templateTasks) => {
    try {
      for (const title of templateTasks) {
        await tasksAPI.create({ title, category: 'daily', priority: 'medium', dueDate: new Date().toISOString() });
      }
      toast.success('Generated tasks for today! ⚡');
      load();
      setShowSmart(false);
    } catch { toast.error('Failed to generate smart tasks.'); }
  };

  const autoPlanWeekly = async () => {
    if (tasks.length === 0) { toast.error('Add some tasks first!'); return; }
    try {
      toast.loading('Planning your week...', { id: 'plan' });
      for (let i = 0; i < tasks.length; i++) {
        const newDate = addDays(new Date(), Math.floor(i / 2)); // 2 tasks per day
        await tasksAPI.update(tasks[i]._id, { dueDate: newDate.toISOString(), category: 'weekly' });
      }
      toast.success('Weekly schedule updated! 📅', { id: 'plan' });
      load();
    } catch { toast.error('Failed to auto-plan week.', { id: 'plan' }); }
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }} className="animate-slide-up">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900 }}>Task Central</h1>
          <p style={{ color: 'var(--slate)', fontSize: 14 }}>{tasks.filter(t => t.completed).length}/{tasks.length} total tasks done</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn-secondary" onClick={() => setShowSmart(true)}><FiCpu size={14} /> Smart Gen</button>
          <button className="btn-secondary" onClick={autoPlanWeekly}><FiCalendar size={14} /> Auto Plan</button>
          <button className="btn-primary" onClick={() => setShowAdd(true)}><FiPlus size={16} /> New Task</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
        {CATEGORIES.map(c => (
          <button key={c} className={`tag ${activeCategory === c ? 'active' : ''}`} onClick={() => setActiveCategory(c)} style={{ textTransform: 'capitalize', padding: '8px 24px' }}>{c}</button>
        ))}
      </div>

      {loading ? (
        [1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 80, borderRadius: 16, marginBottom: 12 }} />)
      ) : tasks.length === 0 ? (
         <GlassCard style={{ padding: 60, textAlign: 'center' }}>
           <div style={{ fontSize: 40, marginBottom: 16 }}>📋</div>
           <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Clean slate!</h3>
           <p style={{ color: 'var(--slate)', marginBottom: 24 }}>Add a task manually or use the Smart Generator.</p>
           <button className="btn-primary" onClick={() => setShowAdd(true)}>Create First Task</button>
         </GlassCard>
      ) : (
        <AnimatePresence>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {tasks.map((task) => (
              <GlassCard key={task._id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', borderLeft: `4px solid var(--${task.priority === 'high' ? 'rose' : 'indigo'})` }}>
                <div className={`checkbox-custom ${task.completed ? 'checked' : ''}`} onClick={() => toggleTask(task)}>
                  {task.completed && <FiCheck size={12} color="white" />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 600, color: task.completed ? 'var(--slate)' : 'var(--text-primary)', textDecoration: task.completed ? 'line-through' : 'none' }}>{task.title}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                     {task.dueDate && (
                       <div style={{ fontSize: 12, color: isPast(new Date(task.dueDate)) && !task.completed ? 'var(--rose)' : 'var(--slate)', display: 'flex', alignItems: 'center', gap: 4 }}>
                         <FiClock size={12} /> {task.completed ? `Done on ${format(new Date(), 'MMM d')}` : isPast(new Date(task.dueDate)) ? 'Missed' : `Due ${formatDistanceToNow(new Date(task.dueDate), { addSuffix: true })}`}
                       </div>
                     )}
                     <span className={`badge badge-${task.priority === 'high' ? 'rose' : 'indigo'}`} style={{ fontSize: 10 }}>{task.priority}</span>
                  </div>
                </div>
                <button className="btn-ghost" onClick={async () => {
                  try { await tasksAPI.delete(task._id); setTasks(prev => prev.filter(t => t._id !== task._id)); toast.success('Task removed.'); } catch { toast.error('Failed to delete.'); }
                }}><FiTrash2 size={16} /></button>
              </GlassCard>
            ))}
          </div>
        </AnimatePresence>
      )}

      <AnimatePresence>
        {showAdd && <AddTaskModal onAdd={(t) => setTasks(prev => [...prev, t])} onClose={() => setShowAdd(false)} />}
        {showSmart && <SmartGeneratorModal onGenerate={generateSmartTasks} onClose={() => setShowSmart(false)} />}
      </AnimatePresence>
    </div>
  );
}
