import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiZap, FiMail, FiArrowLeft, FiCheckCircle } from 'react-icons/fi';
import { authAPI } from '../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.forgotPassword({ email });
      setSent(true);
      toast.success('Reset link sent! Check your email.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animated-bg" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 24 }}>
      <div className="orb orb-1" /><div className="orb orb-2" />
      <motion.div
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FiZap size={22} color="#fff" />
            </div>
            <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>Streakly</span>
          </Link>
        </div>

        <div className="glass-strong" style={{ padding: '40px 36px', borderRadius: 24, boxShadow: 'var(--shadow-elevated)', textAlign: 'center' }}>
          {sent ? (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
              <FiCheckCircle size={48} color="var(--emerald)" style={{ marginBottom: 20 }} />
              <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 12 }}>Check your inbox!</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24, lineHeight: 1.7 }}>
                We've sent a password reset link to <strong style={{ color: '#818cf8' }}>{email}</strong>. It expires in 1 hour.
              </p>
              <Link to="/login" className="btn-primary" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                Back to Login
              </Link>
            </motion.div>
          ) : (
            <>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                <FiMail size={28} color="var(--indigo)" />
              </div>
              <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8, textAlign: 'left' }}>Forgot password?</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 28, textAlign: 'left' }}>
                No worries! Enter your email and we'll send you a reset link.
              </p>
              <form onSubmit={handleSubmit}>
                <div className="input-group" style={{ marginBottom: 20, textAlign: 'left' }}>
                  <label className="input-label">Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <FiMail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input className="input" style={{ paddingLeft: 42 }} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required id="forgot-email" />
                  </div>
                </div>
                <button type="submit" id="forgot-btn" className="btn-primary" disabled={loading} style={{ width: '100%', padding: '14px', marginBottom: 16 }}>
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
              <Link to="/login" className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center', fontSize: 14 }}>
                <FiArrowLeft size={14} /> Back to Login
              </Link>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
