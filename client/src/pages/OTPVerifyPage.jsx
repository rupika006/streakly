import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiZap, FiMail } from 'react-icons/fi';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function OTPVerifyPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(300); // 5 min
  const inputRefs = useRef([]);

  const email = state?.email || '';
  const name = state?.name || 'User';

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 5) inputRefs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) inputRefs.current[i - 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const next = [...otp];
    pasted.split('').forEach((d, i) => { next[i] = d; });
    setOtp(next);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length < 6) { toast.error('Please enter all 6 digits.'); return; }
    setLoading(true);
    try {
      const { data } = await authAPI.verifyOTP({ email, code });
      login(data.user, data.token);
      toast.success(data.message || 'Email verified! 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP. Try again.');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await authAPI.resendOTP({ email });
      toast.success('New OTP sent! Check your email.');
      setCountdown(300);
      setOtp(['', '', '', '', '', '']);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend OTP.');
    } finally {
      setResending(false);
    }
  };

  if (!email) {
    return (
      <div className="animated-bg" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>No email found. Please sign up first.</p>
          <Link to="/signup" className="btn-primary">Go to Signup</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="animated-bg" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 24 }}>
      <div className="orb orb-1" /><div className="orb orb-2" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 20px rgba(99,102,241,0.5)' }}>
              <FiZap size={22} color="#fff" />
            </div>
            <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>Streakly</span>
          </Link>
        </div>

        <div className="glass-strong" style={{ padding: '40px 36px', borderRadius: 24, boxShadow: 'var(--shadow-elevated)', textAlign: 'center' }}>
          {/* Icon */}
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <FiMail size={28} color="var(--indigo)" />
          </div>

          <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8, letterSpacing: '-0.5px' }}>Verify your email</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 8 }}>
            We sent a 6-digit code to
          </p>
          <p style={{ color: '#818cf8', fontWeight: 600, fontSize: 15, marginBottom: 32 }}>{email}</p>

          {/* OTP Inputs */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 32 }} onPaste={handlePaste}>
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => (inputRefs.current[i] = el)}
                className="otp-input"
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                id={`otp-${i}`}
              />
            ))}
          </div>

          {/* Timer */}
          <div style={{ marginBottom: 24, fontSize: 14, color: 'var(--text-muted)' }}>
            {countdown > 0 ? (
              <>Code expires in <span style={{ color: '#818cf8', fontWeight: 600 }}>{formatTime(countdown)}</span></>
            ) : (
              <span style={{ color: 'var(--rose)' }}>Code expired</span>
            )}
          </div>

          <button id="verify-btn" className="btn-primary" onClick={handleVerify} disabled={loading} style={{ width: '100%', padding: '14px', marginBottom: 16 }}>
            {loading ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />
                Verifying...
              </span>
            ) : 'Verify Email ✓'}
          </button>

          <button id="resend-btn" className="btn-ghost" onClick={handleResend} disabled={resending || countdown > 240} style={{ width: '100%', justifyContent: 'center', opacity: countdown > 240 ? 0.5 : 1 }}>
            {resending ? 'Sending...' : "Didn't receive it? Resend OTP"}
          </button>

          <div style={{ marginTop: 24, fontSize: 13, color: 'var(--text-muted)' }}>
            Wrong email? <Link to="/signup" style={{ color: '#818cf8', textDecoration: 'none', fontWeight: 600 }}>Go back</Link>
          </div>
        </div>
      </motion.div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
