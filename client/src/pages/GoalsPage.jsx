import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiTarget, FiPlus, FiTrash2, FiClock, FiCheckCircle, FiX, FiCalendar } from 'react-icons/fi';
import { goalsAPI } from '../services/api';
import { format, formatDistanceToNow, isPast } from 'date-fns';
import GlassCard from '../components/common/GlassCard';

const CATEGORIES = ['learning', 'career', 'health', 'finance', 'personal', 'other'];
const STATUSES = ['active', 'completed', 'paused'];

function AddGoalModal({ onAdd, onClose }) {
  const [form, setForm] = useState({ title: '', description: '', category: 'learning', targetDate: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.targetDate) { toast.error('Title and target date are required.'); return; }
    setLoading(true);
    try {
      const { data } = await goalsAPI.create(form);
      onAdd(data.goal);
      toast.success('Goal established! 🎯');
      onClose();
    } catch { toast.error('Failed to create goal.'); } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div className="modal-box" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24 }}>Set New Objective</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="input-group">
            <label className="input-label">Title</label>
            <input className="input" type="text" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} placeholder="e.g. Graduate with Honors" />
          </div>
          <div className="input-group">
            <label className="input-label">Motivation</label>
            <textarea className="input" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} placeholder="Why does this matter?" rows={3} style={{ resize: 'none' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="input-group">
              <label className="input-label">Domain</label>
              <select className="input" value={form.category} onChange={(e) => setForm({...form, category: e.target.value})}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Deadline</label>
              <input className="input" type="date" value={form.targetDate} onChange={(e) => setForm({...form, targetDate: e.target.value})} style={{ colorScheme: 'dark' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
            <button type="button" className="btn-secondary" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>{loading ? 'Creating...' : 'Create'}</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function GoalsPage() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await goalsAPI.getAll();
      setGoals(data.goals || []);
    } catch { toast.error('Failed to load goals.'); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const updateProgress = async (goal, newProgress) => {
    try {
      const status = newProgress === 100 ? 'completed' : 'active';
      const { data } = await goalsAPI.update(goal._id, { progress: newProgress, status });
      setGoals(prev => prev.map(g => g._id === goal._id ? data.goal : g));
      if (newProgress === 100 && goal.progress !== 100) toast.success('🎉 Milestone reached!');
    } catch { toast.error('Failed to update progress.'); }
  };

  const filtered = goals.filter(g => filter === 'all' || g.status === filter);

  if (loading) {
    return <div style={{ padding: 40 }}><div className="skeleton" style={{ height: 400, borderRadius: 24 }} /></div>;
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }} className="animate-slide-up">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900 }}>Ambition Tracker</h1>
          <p style={{ color: 'var(--slate)', fontSize: 16 }}>Define your long-term vision and track every step.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowAdd(true)}><FiPlus size={18} /> New Goal</button>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
        {['all', ...STATUSES].map(s => (
          <button key={s} className={`tag ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)} style={{ textTransform: 'capitalize', padding: '8px 24px' }}>
            {s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <GlassCard style={{ padding: 80, textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 20 }}>🏁</div>
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 12 }}>No Active Goals</h2>
          <p style={{ color: 'var(--slate)', marginBottom: 32 }}>Your journey starts with a single target. Define it today.</p>
          <button className="btn-primary" onClick={() => setShowAdd(true)}>Set First Goal</button>
        </GlassCard>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 24 }}>
          {filtered.map((goal, i) => (
            <GlassCard key={goal._id} delay={i * 0.1} style={{ padding: 32, borderLeft: `4px solid var(--${goal.status === 'completed' ? 'emerald' : 'indigo'})` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
                <span className={`badge badge-${goal.status === 'completed' ? 'emerald' : 'indigo'}`}>{goal.category}</span>
                <button className="btn-ghost" onClick={async () => {
                  if (window.confirm('Delete this goal?')) {
                    await goalsAPI.delete(goal._id);
                    setGoals(prev => prev.filter(g => g._id !== goal._id));
                    toast.success('Goal removed.');
                  }
                }}><FiTrash2 size={16} /></button>
              </div>

              <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>{goal.title}</h3>
              {goal.description && <p style={{ fontSize: 14, color: 'var(--slate)', marginBottom: 24, lineHeight: 1.5 }}>{goal.description}</p>}

              <div style={{ marginTop: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--slate)', marginBottom: 10 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FiCalendar size={14} /> {format(new Date(goal.targetDate), 'MMM d, yyyy')}</span>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{goal.progress}%</span>
                </div>
                
                <div style={{ position: 'relative', height: 10, background: 'rgba(255,255,255,0.05)', borderRadius: 5, overflow: 'hidden', marginBottom: 20 }}>
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${goal.progress}%` }}
                    transition={{ duration: 1 }}
                    style={{ height: '100%', background: goal.status === 'completed' ? 'var(--gradient-success)' : 'var(--gradient-primary)', borderRadius: 5 }}
                  />
                </div>

                {goal.status !== 'completed' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <FiClock size={16} color="var(--slate)" />
                    <input 
                      type="range" min="0" max="100" step="5"
                      value={goal.progress}
                      onChange={(e) => updateProgress(goal, parseInt(e.target.value))}
                      style={{ flex: 1, accentColor: 'var(--indigo)' }}
                    />
                  </div>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
