import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiZap, FiArrowRight, FiCheckCircle, FiTrendingUp, FiAward, FiClock, FiCpu, FiShield } from 'react-icons/fi';
import StreaklyLogo from '../components/common/StreaklyLogo';

const features = [
  { icon: <FiClock />, title: 'Focus Mode', desc: 'Minimalist Pomodoro timer to help students enter deep work states without distractions.', color: 'var(--rose)' },
  { icon: <FiCpu />, title: 'Smart Planner', desc: 'Auto-generate study schedules and distribute your workload evenly across the week.', color: 'var(--indigo)' },
  { icon: <FiTrendingUp />, title: 'Visual Progress', desc: 'Track your growth with premium analytics and completion velocity charts.', color: 'var(--emerald)' },
  { icon: <FiZap />, title: 'Streak Power', desc: 'Streakly rewards consistency. Build your streak every day and watch your habit score grow.', color: 'var(--amber)' },
  { icon: <FiAward />, title: 'Unlockable Rewards', desc: 'Complete daily tasks to unlock mystery riddles and earn achievement points.', color: 'var(--cyan)' },
  { icon: <FiShield />, title: 'Privacy First', desc: 'Your data is encrypted and synced across devices with secure OTP authentication.', color: 'var(--slate)' },
];

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
};

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', overflow: 'hidden' }} className="animate-fade-in">
      {/* ─── Navbar ─────────────────────────────────── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 60px',
        background: 'rgba(8,8,21,0.7)',
        backdropFilter: 'blur(30px)',
        borderBottom: '1px solid var(--border-color)',
      }}>
        {/* Premium Logo */}
        <StreaklyLogo size="md" variant="full" />

        <div style={{ display: 'flex', gap: 16 }}>
          <Link to="/login" className="btn-ghost" style={{ fontWeight: 600 }}>Login</Link>
          <Link to="/signup" className="btn-primary" style={{ padding: '10px 24px', fontSize: 15, fontWeight: 700 }}>Join Now <FiArrowRight size={16} /></Link>
        </div>
      </nav>

      {/* ─── Hero ───────────────────────────────────── */}
      <section style={{ paddingTop: 180, paddingBottom: 100, textAlign: 'center', px: 24, position: 'relative' }}>
        <div className="orb orb-1" style={{ opacity: 0.3 }} />
        <div className="orb orb-2" style={{ opacity: 0.2 }} />

        <div style={{ maxWidth: 900, margin: '0 auto', position: 'relative', zIndex: 1, px: 24 }}>
          <motion.div {...fadeUp} transition={{ delay: 0.1, ...fadeUp.transition }}>
            <span className="badge badge-indigo" style={{ marginBottom: 32, padding: '8px 20px', fontSize: 13, fontWeight: 700 }}>
              ⚡ Build Your Daily Streak
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 1, ease: [0.16, 1, 0.3, 1] }}
            style={{ fontSize: 'clamp(44px, 8vw, 90px)', fontWeight: 900, lineHeight: 1, letterSpacing: '-2.5px', marginBottom: 32, color: 'var(--text-primary)' }}
          >
            Design your <span className="text-gradient">Consistency.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            style={{ fontSize: 20, color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: 640, margin: '0 auto 48px', fontWeight: 500 }}
          >
            Stay productive, track streaks, and enjoy your student life. Streakly helps you turn long-term goals into daily accomplishments.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <Link to="/signup" className="btn-primary" style={{ fontSize: 17, padding: '16px 40px', fontWeight: 800 }}>
              Start Productivity Streak <FiArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary" style={{ fontSize: 17, padding: '16px 40px', fontWeight: 700 }}>
              Login to Workspace
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 1 }}
            style={{ marginTop: 60, display: 'flex', gap: 32, justifyContent: 'center', flexWrap: 'wrap', opacity: 0.6 }}
          >
            {['Distraction Free', 'Smart Planning', 'Visual Analytics'].map((text) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600 }}>
                <FiCheckCircle size={16} color="var(--emerald)" /> {text}
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── Bento Features ─────────────────────────── */}
      <section style={{ padding: '100px 60px', maxWidth: 1240, margin: '0 auto' }}>
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          style={{ textAlign: 'center', marginBottom: 80 }}
        >
          <h2 style={{ fontSize: 48, fontWeight: 900, marginBottom: 16, letterSpacing: '-1.5px' }}>Power user tools for <span className="text-gradient">high performers.</span></h2>
          <p style={{ color: 'var(--slate)', fontSize: 18, maxWidth: 600, margin: '0 auto' }}>A complete productivity workspace designed to eliminate friction and help you focus on what matters.</p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 32 }}>
          {features.map((f, i) => (
             <motion.div 
               key={i}
               initial={{ opacity: 0, y: 30 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               transition={{ delay: i * 0.1 }}
               className="glass-premium"
               style={{ padding: 40 }}
             >
                <div style={{ width: 50, height: 50, borderRadius: 14, background: `${f.color}20`, color: f.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, marginBottom: 24 }}>
                  {f.icon}
                </div>
                <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 12 }}>{f.title}</h3>
                <p style={{ color: 'var(--slate)', fontSize: 15, lineHeight: 1.6 }}>{f.desc}</p>
             </motion.div>
          ))}
        </div>
      </section>

      {/* ─── Footer ─────────────────────────────────── */}
      <footer style={{ padding: '100px 60px 60px', borderTop: '1px solid var(--border-color)', textAlign: 'center' }}>
         <div style={{ maxWidth: 800, margin: '0 auto' }}>
            <h2 style={{ fontSize: 36, fontWeight: 900, marginBottom: 16 }}>Ready to upgrade your student potential?</h2>
            <Link to="/signup" className="btn-primary" style={{ padding: '14px 40px', fontSize: 16, fontWeight: 800 }}>Join Streakly Now</Link>
            
            <div style={{ marginTop: 80, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
              <StreaklyLogo size="sm" variant="full" />
              <span style={{ color: 'var(--slate)', marginLeft: 4 }}>© 2026 Productivity OS — Built for consistency.</span>
            </div>
         </div>
      </footer>
    </div>
  );
}
