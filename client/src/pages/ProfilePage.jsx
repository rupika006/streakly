import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { progressAPI } from '../services/api';
import { motion } from 'framer-motion';
import {
  FiZap, FiAward, FiStar, FiTrendingUp, FiMail,
  FiShield, FiCalendar, FiTarget, FiClock, FiCheckSquare
} from 'react-icons/fi';
import GlassCard from '../components/common/GlassCard';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, Title, Tooltip, Legend, Filler
);

const AVATARS = [
  'https://api.dicebear.com/7.x/pixel-art/svg?seed=Felix',
  'https://api.dicebear.com/7.x/pixel-art/svg?seed=Anya',
  'https://api.dicebear.com/7.x/pixel-art/svg?seed=Max',
  'https://api.dicebear.com/7.x/pixel-art/svg?seed=Luna',
  'https://api.dicebear.com/7.x/pixel-art/svg?seed=Oscar',
];

function StatBadge({ icon: Icon, label, value, color, bg }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '20px 16px', borderRadius: 16,
      background: bg || 'rgba(255,255,255,0.04)',
      border: `1px solid ${color}30`,
      flex: 1, minWidth: 100, gap: 8, textAlign: 'center',
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: 12,
        background: `${color}18`, color,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={18} />
      </div>
      <div style={{ fontSize: 22, fontWeight: 900, color: 'var(--text-primary)', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--slate)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
    </div>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const { data } = await progressAPI.get({ range: '30' });
        setStats(data);
      } catch (err) {
        console.warn('[Profile] Failed to load analytics:', err.message);
        // Set empty stats so the page still renders
        setStats({ dailyProgress: [], categoryStats: [], scatterData: [] });
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const dailyProgressData = {
    labels: stats?.dailyProgress?.map(d => d._id?.slice(8)) || [],
    datasets: [{
      label: 'Tasks Completed',
      data: stats?.dailyProgress?.map(d => d.tasksCompleted) || [],
      backgroundColor: 'rgba(99, 102, 241, 0.35)',
      borderColor: 'var(--indigo)',
      borderWidth: 2,
      borderRadius: 8,
      hoverBackgroundColor: 'rgba(99,102,241,0.6)',
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(10,10,20,0.95)',
        titleColor: '#fff',
        bodyColor: '#f1f5f9',
        padding: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
      },
    },
    scales: {
      y: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: 'var(--slate)', font: { size: 11 } },
        border: { display: false },
      },
      x: {
        grid: { display: false },
        ticks: { color: 'var(--slate)', font: { size: 11 } },
        border: { display: false },
      },
    },
  };

  if (loading) {
    return (
      <div style={{ padding: 0 }}>
        <div className="skeleton" style={{ height: 200, borderRadius: 24, marginBottom: 24 }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 24 }}>
          <div className="skeleton" style={{ height: 320, borderRadius: 24 }} />
          <div className="skeleton" style={{ height: 320, borderRadius: 24 }} />
        </div>
      </div>
    );
  }

  const avatarSrc = user?.avatar || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${encodeURIComponent(user?.name || 'user')}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{ maxWidth: 1040, margin: '0 auto' }}
    >
      {/* ── Hero Banner ────────────────────────────── */}
      <div style={{
        position: 'relative', borderRadius: 24, overflow: 'hidden',
        marginBottom: 28, padding: '40px 40px 36px',
        background: 'linear-gradient(135deg, rgba(99,102,241,0.18) 0%, rgba(139,92,246,0.12) 50%, rgba(6,182,212,0.08) 100%)',
        border: '1px solid rgba(99,102,241,0.2)',
        backdropFilter: 'blur(20px)',
      }}>
        {/* Decorative orbs */}
        <div style={{ position: 'absolute', top: -60, right: -60, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.2), transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -40, left: '30%', width: 160, height: 160, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.15), transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 28, position: 'relative', zIndex: 1 }}>
          {/* Avatar */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{
              width: 96, height: 96, borderRadius: '50%',
              padding: 3,
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #06b6d4)',
            }}>
              <img
                src={avatarSrc}
                alt={`${user?.name}'s avatar`}
                style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'var(--bg-secondary)', display: 'block' }}
              />
            </div>
            {/* Online indicator */}
            <div style={{
              position: 'absolute', bottom: 4, right: 4,
              width: 18, height: 18, borderRadius: '50%',
              background: 'var(--emerald)',
              border: '3px solid var(--bg-primary)',
              boxShadow: '0 0 8px rgba(16,185,129,0.6)',
            }} />
          </div>

          {/* Name & email */}
          <div style={{ flex: 1 }}>
            <h1 style={{
              fontSize: 28, fontWeight: 900,
              color: 'var(--text-primary)',
              letterSpacing: '-0.5px', marginBottom: 4,
              /* IMPORTANT: no text-transform so name shows exactly as entered */
            }}>
              {user?.name}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--slate)', fontSize: 14, marginBottom: 16 }}>
              <FiMail size={14} />
              <span>{user?.email}</span>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '5px 14px', borderRadius: 40,
                background: 'rgba(99,102,241,0.15)', color: 'var(--indigo)',
                border: '1px solid rgba(99,102,241,0.25)',
                fontSize: 12, fontWeight: 700,
              }}>
                <FiShield size={11} /> Pro Member
              </span>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '5px 14px', borderRadius: 40,
                background: 'rgba(245,158,11,0.15)', color: 'var(--amber)',
                border: '1px solid rgba(245,158,11,0.25)',
                fontSize: 12, fontWeight: 700,
              }}>
                <FiAward size={11} /> Streak Master
              </span>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '5px 14px', borderRadius: 40,
                background: 'rgba(16,185,129,0.12)', color: 'var(--emerald)',
                border: '1px solid rgba(16,185,129,0.2)',
                fontSize: 12, fontWeight: 700,
              }}>
                <FiCalendar size={11} /> Active
              </span>
            </div>
          </div>

          {/* Quick stats row */}
          <div style={{ display: 'flex', gap: 12, flexShrink: 0 }}>
            <StatBadge icon={FiZap} label="Streak" value={user?.streakCount ?? 0} color="var(--amber)" />
            <StatBadge icon={FiStar} label="Best" value={user?.longestStreak ?? 0} color="var(--indigo)" />
            <StatBadge icon={FiTrendingUp} label="Score" value={user?.habitScore ?? 0} color="var(--emerald)" />
          </div>
        </div>
      </div>

      {/* ── Two-column body ─────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 24, alignItems: 'start' }}>

        {/* Left — Journey Stats card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <GlassCard style={{ padding: 28 }}>
            <h2 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 20, letterSpacing: '-0.3px' }}>
              Journey Stats
            </h2>

            {[
              {
                icon: FiZap, label: 'Current Streak', sub: 'Consistency is power',
                value: `${user?.streakCount ?? 0} days`, color: 'var(--rose)',
                bg: 'rgba(244,63,94,0.08)',
              },
              {
                icon: FiStar, label: 'Longest Streak', sub: 'All-time record',
                value: `${user?.longestStreak ?? 0} days`, color: 'var(--indigo)',
                bg: 'rgba(99,102,241,0.08)',
              },
              {
                icon: FiTrendingUp, label: 'Habit Score', sub: 'Total XP earned',
                value: `${user?.habitScore ?? 0} pts`, color: 'var(--cyan)',
                bg: 'rgba(6,182,212,0.08)',
              },
            ].map(({ icon: Icon, label, sub, value, color, bg }) => (
              <div
                key={label}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 16px', borderRadius: 14,
                  background: bg, marginBottom: 10,
                  border: `1px solid ${color}22`,
                  transition: 'transform 0.2s ease',
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateX(4px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateX(0)'}
              >
                <div style={{
                  width: 42, height: 42, borderRadius: 12,
                  background: `${color}20`, color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <Icon size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{label}</div>
                  <div style={{ fontSize: 11, color: 'var(--slate)', marginTop: 2 }}>{sub}</div>
                </div>
                <div style={{ fontSize: 16, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{value}</div>
              </div>
            ))}
          </GlassCard>

          {/* Milestones */}
          <GlassCard style={{ padding: 28 }}>
            <h2 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 20, letterSpacing: '-0.3px' }}>
              Milestones
            </h2>
            {[
              { title: 'Early Bird', desc: '5 tasks before 9 AM', icon: FiClock, color: 'var(--amber)' },
              { title: 'Momentum Master', desc: '7-day streak kept', icon: FiZap, color: 'var(--rose)' },
              { title: 'Focus Titan', desc: '10+ hrs deep work', icon: FiTarget, color: 'var(--indigo)' },
              { title: 'Task Crusher', desc: '100 tasks completed', icon: FiCheckSquare, color: 'var(--emerald)' },
            ].map((m, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 0',
                borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.05)' : 'none',
              }}>
                <div style={{
                  width: 34, height: 34, borderRadius: 10,
                  background: `${m.color}18`, color: m.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <m.icon size={15} />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{m.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--slate)' }}>{m.desc}</div>
                </div>
              </div>
            ))}
          </GlassCard>
        </div>

        {/* Right — Analytics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Chart card */}
          <GlassCard style={{ padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.3px' }}>Activity — Last 30 Days</h2>
              <span style={{
                padding: '4px 14px', borderRadius: 40, fontSize: 12, fontWeight: 700,
                background: 'rgba(99,102,241,0.12)', color: 'var(--indigo)',
                border: '1px solid rgba(99,102,241,0.2)',
              }}>
                Tasks / Day
              </span>
            </div>
            <div style={{ height: 220 }}>
              <Bar data={dailyProgressData} options={chartOptions} />
            </div>
          </GlassCard>

          {/* Mini stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {[
              { icon: FiZap, label: 'Current Streak', value: `${user?.streakCount ?? 0}d`, color: 'var(--amber)', gradient: 'rgba(245,158,11,0.1)' },
              { icon: FiStar, label: 'Longest Streak', value: `${user?.longestStreak ?? 0}d`, color: 'var(--indigo)', gradient: 'rgba(99,102,241,0.1)' },
              { icon: FiTrendingUp, label: 'Habit Score', value: `${user?.habitScore ?? 0}`, color: 'var(--emerald)', gradient: 'rgba(16,185,129,0.1)' },
            ].map(({ icon: Icon, label, value, color, gradient }) => (
              <div key={label} style={{
                padding: '20px',
                borderRadius: 16,
                background: gradient,
                border: `1px solid ${color}25`,
                display: 'flex', flexDirection: 'column', gap: 10,
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${color}25`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{
                  width: 38, height: 38, borderRadius: 10,
                  background: `${color}20`, color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={16} />
                </div>
                <div style={{ fontSize: 26, fontWeight: 900, color, lineHeight: 1 }}>{value}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--slate)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Profile details card */}
          <GlassCard style={{ padding: 28 }}>
            <h2 style={{ fontSize: 15, fontWeight: 800, marginBottom: 20, letterSpacing: '-0.3px' }}>Account Details</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {[
                { label: 'Display Name', value: user?.name, icon: FiShield },
                { label: 'Email Address', value: user?.email, icon: FiMail },
                { label: 'Member Since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A', icon: FiCalendar },
              ].map(({ label, value, icon: Icon }, i, arr) => (
                <div key={label} style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 0',
                  borderBottom: i < arr.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10,
                    background: 'rgba(255,255,255,0.05)', color: 'var(--indigo)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <Icon size={15} />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--slate)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>{label}</div>
                    {/* Name/value shown EXACTLY as stored — no text-transform */}
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{value || '—'}</div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </motion.div>
  );
}
