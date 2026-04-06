import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiUser, FiArrowRight, FiEye, FiEyeOff, FiCheckCircle } from 'react-icons/fi';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/common/GlassCard';
import StreaklyLogo from '../components/common/StreaklyLogo';

export default function SignupPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await authAPI.signup(form);
      toast.success('Account created successfully! 🎉');
      login(data.user, data.token);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animated-bg" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 24 }}>
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 }}
      >
        <div style={{ textAlign: 'center', marginBottom: 40, display: 'flex', justifyContent: 'center' }}>
          <StreaklyLogo size="lg" variant="full" linkTo="/" />
        </div>

        <GlassCard style={{ padding: '48px 40px' }}>
          <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 8, letterSpacing: '-0.5px' }}>Start Your Journey</h1>
          <p style={{ color: 'var(--slate)', fontSize: 15, marginBottom: 32 }}>Build unstoppable habits and stay consistent.</p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="input-group">
              <label className="input-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <FiUser size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--slate)' }} />
                <input
                  className="input" style={{ paddingLeft: 48 }}
                  type="text" name="name" value={form.name}
                  onChange={handleChange} placeholder="Alex Chen"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <FiMail size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--slate)' }} />
                <input
                  className="input" style={{ paddingLeft: 48 }}
                  type="email" name="email" value={form.email}
                  onChange={handleChange} placeholder="alex@university.edu"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Password</label>
              <div style={{ position: 'relative' }}>
                <FiLock size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--slate)' }} />
                <input
                  className="input" style={{ paddingLeft: 48, paddingRight: 48 }}
                  type={showPw ? 'text' : 'password'} name="password"
                  value={form.password} onChange={handleChange}
                  placeholder="••••••••" required
                />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--slate)', cursor: 'pointer' }}>
                  {showPw ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
            </div>

            {form.password && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: form.password.length >= 6 ? 'var(--emerald)' : 'var(--rose)', fontWeight: 600 }}>
                <FiCheckCircle size={14} /> {form.password.length >= 6 ? 'Secure complexity' : 'Minimum 6 characters'}
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: 12, padding: '16px' }}>
              {loading ? 'Registering...' : <><FiArrowRight size={18} /> Join Streakly</>}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 32, fontSize: 15, color: 'var(--slate)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--indigo)', fontWeight: 700 }}>Workspace login</Link>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
