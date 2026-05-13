import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { users } from '../../data/mockData';
import { User, Mail, Lock, Eye, EyeOff, LogIn, MapPin, UserPlus } from 'lucide-react';

export default function UserLogin({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTimeout(() => {
      // Allow any registered user to enter through here
      const user = users.find(u => u.email === email && u.password === password);
      if (user) {
        onLogin(user);
        // Navigation handled by App.jsx based on role
      } else {
        setError('Email ou palavra-passe incorrectos');
      }
      setLoading(false);
    }, 600);
  };

  const handleGuest = () => {
    // Explicit guest role
    const guestUser = { id: 999, name: 'Visitante', email: 'guest@fuelmoz.co.mz', role: 'user', avatar: 'V' };
    onLogin(guestUser);
    navigate('/dashboard');
  };

  return (
    <div style={s.container}>
      <div style={s.glow}></div>
      <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} style={s.card}>
        
        <div style={s.iconBox}><User size={28} color="#3b82f6" /></div>
        <h2 style={s.title}>FuelMoz</h2>
        <p style={s.sub}>Encontre combustível disponível em tempo real</p>

        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.inputWrap}>
            <Mail size={16} color="#5a5a6e" style={s.inputIcon} />
            <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} style={s.input} required />
          </div>
          <div style={s.inputWrap}>
            <Lock size={16} color="#5a5a6e" style={s.inputIcon} />
            <input type={showPw ? 'text' : 'password'} placeholder="Palavra-passe" value={password} onChange={e => setPassword(e.target.value)} style={s.input} required />
            <button type="button" onClick={() => setShowPw(!showPw)} style={s.eyeBtn}>
              {showPw ? <EyeOff size={16} color="#5a5a6e" /> : <Eye size={16} color="#5a5a6e" />}
            </button>
          </div>

          {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={s.error}>{error}</motion.p>}

          <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            style={{ ...s.submitBtn, opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? <div style={s.spinner}></div> : <><LogIn size={16} /><span>Entrar na Conta</span></>}
          </motion.button>
        </form>

        <div style={s.divider}><span style={s.divLine}></span><span style={s.divText}>acesso rápido</span><span style={s.divLine}></span></div>

        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleGuest} style={s.guestBtn}>
          <MapPin size={16} /><span>Entrar como Visitante</span>
        </motion.button>

        <div style={s.footer}>
          <p style={s.regText}>Não tem conta? <button onClick={() => navigate('/register')} style={s.regLink}>Criar conta</button></p>
        </div>
      </motion.div>
    </div>
  );
}

const s = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', background: '#07070a', padding: 20 },
  glow: { position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle,rgba(59,130,246,0.05),transparent 70%)', filter: 'blur(80px)', pointerEvents: 'none' },
  card: { width: '100%', maxWidth: 400, background: 'rgba(17,17,24,0.8)', backdropFilter: 'blur(40px)', borderRadius: 28, border: '1px solid rgba(255,255,255,0.05)', padding: '44px 32px', textAlign: 'center', zIndex: 10 },
  iconBox: { width: 56, height: 56, borderRadius: 16, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' },
  title: { fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginBottom: 6, letterSpacing: '-1px' },
  sub: { fontSize: '0.85rem', color: '#5a5a6e', marginBottom: 32 },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  inputWrap: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: { position: 'absolute', left: 14, pointerEvents: 'none' },
  input: { width: '100%', padding: '14px 14px 14px 42px', borderRadius: 14, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.9rem', outline: 'none', transition: 'border 0.2s' },
  eyeBtn: { position: 'absolute', right: 12, background: 'none', border: 'none', cursor: 'pointer', display: 'flex' },
  error: { color: '#ef4444', fontSize: '0.78rem', textAlign: 'left', marginTop: 4 },
  submitBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 15, borderRadius: 15, background: 'linear-gradient(135deg,#3b82f6,#2563eb)', color: '#fff', fontSize: '0.95rem', fontWeight: 700, border: 'none', cursor: 'pointer', boxShadow: '0 8px 24px rgba(59,130,246,0.25)', marginTop: 8 },
  divider: { display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0' },
  divLine: { flex: 1, height: 1, background: 'rgba(255,255,255,0.05)' },
  divText: { color: '#5a5a6e', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '1px' },
  guestBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: 14, borderRadius: 14, background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.12)', color: '#22c55e', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer' },
  footer: { marginTop: 24, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.04)' },
  regText: { fontSize: '0.85rem', color: '#5a5a6e' },
  regLink: { background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' },
  spinner: { width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.6s linear infinite' },
};
