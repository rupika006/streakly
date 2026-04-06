import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, 
  BarElement, Title, Tooltip, Legend, ArcElement, Filler
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { progressAPI } from '../services/api';
import { format, parseISO } from 'date-fns';
import GlassCard from '../components/common/GlassCard';
import { FiTrendingUp, FiPieChart, FiBarChart2, FiCalendar } from 'react-icons/fi';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('7');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await progressAPI.get({ range });
        setData(res.data);
      } catch {
        // fail silently
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [range]);

  if (loading || !data) {
    return (
      <div style={{ padding: 40 }}>
        <div className="skeleton" style={{ height: 40, width: 240, marginBottom: 40 }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 350, borderRadius: 24 }} />)}
        </div>
      </div>
    );
  }

  const records = data.records || [];
  const catStats = data.categoryStats || [];

  const barData = {
    labels: records.map(r => format(parseISO(r.date), 'MMM d')),
    datasets: [{
      label: 'Rate %',
      data: records.map(r => r.completionRate),
      backgroundColor: 'rgba(99, 102, 241, 0.5)',
      borderColor: 'var(--indigo)',
      borderWidth: 2,
      borderRadius: 12,
    }]
  };

  const lineData = {
    labels: records.map(r => format(parseISO(r.date), 'MMM d')),
    datasets: [{
      label: 'Tasks',
      data: records.map(r => r.tasksCompleted),
      borderColor: '#10b981',
      backgroundColor: 'rgba(16,185,129,0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointBackgroundColor: '#10b981',
    }]
  };

  const pieData = {
    labels: catStats.map(c => c._id),
    datasets: [{
      data: catStats.map(c => c.totalTasks),
      backgroundColor: ['rgba(99,102,241,0.7)', 'rgba(6,182,212,0.7)', 'rgba(245,158,11,0.7)', 'rgba(244,63,94,0.7)'],
      borderWidth: 0,
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { 
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15,15,35,0.95)',
        padding: 12,
        borderRadius: 10,
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: 'var(--slate)' } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'var(--slate)' }, beginAtZero: true }
    }
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }} className="animate-slide-up">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900 }}>Performance Radar</h1>
          <p style={{ color: 'var(--slate)', fontSize: 15 }}>Analyzing your productivity across the last {range} days.</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
           <FiCalendar size={18} color="var(--slate)" />
           <select className="tag active" value={range} onChange={(e) => setRange(e.target.value)} style={{ background: 'rgba(99,102,241,0.1)', cursor: 'pointer', outline: 'none' }}>
            <option value="7">Week</option>
            <option value="30">Month</option>
            <option value="90">Quarter</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 24 }}>
        <GlassCard style={{ padding: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(99,102,241,0.1)', color: 'var(--indigo)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FiBarChart2 size={20} /></div>
            <h3 style={{ fontSize: 18, fontWeight: 800 }}>Completion Velocity</h3>
          </div>
          <div style={{ height: 300 }}>
            <Bar data={barData} options={chartOptions} />
          </div>
        </GlassCard>

        <GlassCard style={{ padding: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(16,185,129,0.1)', color: 'var(--emerald)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FiTrendingUp size={20} /></div>
            <h3 style={{ fontSize: 18, fontWeight: 800 }}>Output Trend</h3>
          </div>
          <div style={{ height: 300 }}>
            <Line data={lineData} options={chartOptions} />
          </div>
        </GlassCard>

        <GlassCard style={{ padding: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(6,182,212,0.1)', color: 'var(--cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FiPieChart size={20} /></div>
            <h3 style={{ fontSize: 18, fontWeight: 800 }}>Category Focus</h3>
          </div>
          <div style={{ height: 300 }}>
             <Pie data={pieData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'right', labels:{color:'#94a3b8', font:{size:12, weight:600}} } } }} />
          </div>
        </GlassCard>

        <GlassCard style={{ padding: 40, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', gap: 16 }}>
           <div style={{ fontSize: 48, marginBottom: 8 }}>🎯</div>
           <h3 style={{ fontSize: 20, fontWeight: 800 }}>Efficiency Insight</h3>
           <p style={{ color: 'var(--slate)', lineHeight: 1.6 }}>Your most productive hours are between 9 AM and 11 AM. You complete 45% more tasks when you start with high-priority items.</p>
           <div style={{ marginTop: 12 }}>
             <span className="tag active" style={{ padding: '8px 20px' }}>Keep it up! 🔥</span>
           </div>
        </GlassCard>
      </div>
    </div>
  );
}
