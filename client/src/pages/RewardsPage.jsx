import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiAward, FiLock, FiUnlock, FiKey, FiX, FiCheckCircle } from 'react-icons/fi';
import { rewardsAPI } from '../services/api';
import { format } from 'date-fns';
import GlassCard from '../components/common/GlassCard';

export default function RewardsPage() {
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [answeringFor, setAnsweringFor] = useState(null);
  const [answer, setAnswer] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await rewardsAPI.getAll();
      setRewards(data.rewards || []);
    } catch { toast.error('Failed to load rewards.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSolve = async (e) => {
    e.preventDefault();
    if (!answer.trim()) return;
    
    try {
      const { data } = await rewardsAPI.solve(answeringFor, { answer });
      if (data.correct) {
        toast.success(data.message, { icon: '🎉' });
        setRewards(prev => prev.map(r => r._id === answeringFor ? { ...r, riddle: { ...r.riddle, solved: true, answer: data.answer }, points: data.points } : r));
        setAnsweringFor(null);
        setAnswer('');
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error('Error submitting answer.');
    }
  };

  const solvedCount = rewards.filter(r => r.riddle?.solved).length;
  const totalPoints = rewards.reduce((acc, r) => acc + (r.points || 0), 0);

  if (loading) {
     return <div style={{ padding: 40 }}><div className="skeleton" style={{ height: 400, borderRadius: 24 }} /></div>;
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }} className="animate-slide-up">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900 }}>Rewards Vault</h1>
          <p style={{ color: 'var(--slate)', fontSize: 16 }}>Unlock exclusive riddles by maintaining your daily streak.</p>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <GlassCard style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 12 }}>
             <FiAward size={20} color="var(--indigo)" />
             <div style={{ fontSize: 18, fontWeight: 800 }}>{solvedCount}/{rewards.length}</div>
          </GlassCard>
          <GlassCard style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 12 }}>
             <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--emerald)' }}>{totalPoints} pts</div>
          </GlassCard>
        </div>
      </div>

      {rewards.length === 0 ? (
        <GlassCard style={{ padding: 80, textAlign: 'center' }}>
          <div style={{ fontSize: 64, marginBottom: 24 }}>🗝️</div>
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 12 }}>Vault is Locked</h2>
          <p style={{ color: 'var(--slate)', maxWidth: 400, margin: '0 auto 32px' }}>
             Complete 100% of your daily tasks today to unlock a new mystery reward.
          </p>
          <button className="btn-primary" onClick={() => (window.location.href = '/tasks')}>Go to Tasks</button>
        </GlassCard>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 24 }}>
          {rewards.map((reward, i) => (
            <GlassCard 
              key={reward._id} 
              delay={i * 0.1}
              style={{ padding: 32, borderTop: `4px solid ${reward.riddle?.solved ? 'var(--emerald)' : 'var(--indigo)'}` }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
                 <div className={`badge badge-${reward.riddle?.solved ? 'emerald' : 'indigo'}`}>
                   {reward.riddle?.solved ? 'Completed' : 'Locked Mystery'}
                 </div>
                 <FiAward size={18} color={reward.riddle?.solved ? 'var(--emerald)' : 'var(--slate)'} />
              </div>
              
              <div style={{ minHeight: 120, marginBottom: 24 }}>
                 <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12 }}>Riddle #{i + 1}</h3>
                 <p style={{ fontSize: 15, color: 'var(--text-primary)', lineHeight: 1.6, fontStyle: 'italic', background: 'rgba(255,255,255,0.03)', padding: 16, borderRadius: 12 }}>
                   "{reward.riddle?.question}"
                 </p>
              </div>

              <div style={{ marginTop: 'auto' }}>
                {reward.riddle?.solved ? (
                   <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--emerald)', fontWeight: 700 }}>
                      <FiCheckCircle /> Solved: {reward.riddle.answer}
                   </div>
                ) : answeringFor === reward._id ? (
                   <form onSubmit={handleSolve} style={{ display: 'flex', gap: 8 }}>
                     <input 
                       className="input" 
                       placeholder="Your answer..." 
                       value={answer} 
                       onChange={(e) => setAnswer(e.target.value)}
                       autoFocus
                     />
                     <button type="submit" className="btn-primary" style={{ padding: '0 16px' }}>Verify</button>
                   </form>
                ) : (
                   <button className="btn-secondary" onClick={() => setAnsweringFor(reward._id)} style={{ width: '100%' }}>
                      <FiKey size={14} /> Guess Answer
                   </button>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
