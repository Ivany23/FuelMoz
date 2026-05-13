import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { users } from '../../data/mockData';
import { Shield, Mail, Lock, Eye, EyeOff, LogIn, ArrowLeft } from 'lucide-react';

export default function AdminLogin({ onLogin }) {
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
      const user = users.find(u => u.email === email && u.password === password && (u.role === 'admin' || u.role === 'owner'));
      if (user) {
        onLogin(user);
        navigate(user.role === 'admin' ? '/admin' : '/owner');
      } else {
        setError('Credenciais inválidas ou sem permissão de administrador');
      }
      setLoading(false);
    }, 700);
  };

  return (
    <div style={s.container}>
      <div style={s.glow}></div>
      <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} style={s.card}>
        <button onClick={() => navigate('/')} style={s.backBtn}><ArrowLeft size={18} /></button>

        <div style={s.iconBox}><Shield size={28} color="#14b8a6" /></div>
        <h2 style={s.title}>Acesso Administrativo</h2>
        <p style={s.sub}>Administradores e donos de bombas</p>

        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.inputWrap}>
            <Mail size={16} color="#5a5a6e" style={s.inputIcon} />
            <input type="email" placeholder="Email administrativo" value={email} onChange={e => setEmail(e.target.value)} style={s.input} required />
          </div>
          <div style={s.inputWrap}>
            <Lock size={16} color="#5a5a6e" style={s.inputIcon} />
            <input type={showPw ? 'text' : 'password'} placeholder="Palavra-passe" value={password} onChange={e => setPassword(e.target.value)} style={s.input} required />
            <button type="button" onClick={() => setShowPw(!showPw)} style={s.eyeBtn}>
              {showPw ? <EyeOff size={16} color="#5a5a6e" /> : <Eye size={16} color="#5a5a6e" />}
            </button>
          </div>

          {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={s.error}>{error}</motion.p>}

          <button type="button" style={s.forgot}>Esqueceu a palavra-passe?</button>

          <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            style={{ ...s.submitBtn, opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? <div style={s.spinner}></div> : <><LogIn size={16} /><span>Entrar como Admin</span></>}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}

const spinKf = document.createElement('style');
spinKf.textContent = `@keyframes spin{to{transform:rotate(360deg)}}`;
if (!document.querySelector('[data-sp-al]')) { spinKf.setAttribute('data-sp-al','1'); document.head.appendChild(spinKf); }

const s = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', padding: 20 },
  glow: { position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle,rgba(20,184,166,0.06),transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' },
  card: { width: '100%', maxWidth: 400, background: 'rgba(17,17,24,0.85)', backdropFilter: 'blur(40px)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.06)', padding: '40px 32px', textAlign: 'center', zIndex: 10, position: 'relative' },
  backBtn: { position: 'absolute', top: 16, left: 16, width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b8b9e', cursor: 'pointer' },
  iconBox: { width: 56, height: 56, borderRadius: 16, background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' },
  title: { fontSize: '1.4rem', fontWeight: 700, color: '#fff', marginBottom: 4 },
  sub: { fontSize: '0.82rem', color: '#5a5a6e', marginBottom: 28 },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  inputWrap: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: { position: 'absolute', left: 14, pointerEvents: 'none' },
  input: { width: '100%', padding: '13px 14px 13px 42px', borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.9rem' },
  eyeBtn: { position: 'absolute', right: 12, background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex' },
  error: { color: '#ef4444', fontSize: '0.78rem', textAlign: 'left' },
  forgot: { background: 'none', border: 'none', color: '#14b8a6', fontSize: '0.78rem', textAlign: 'right', cursor: 'pointer', padding: 0 },
  submitBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 14, background: 'linear-gradient(135deg,#14b8a6,#0d9488)', color: '#fff', fontSize: '0.92rem', fontWeight: 600, border: 'none', cursor: 'pointer', boxShadow: '0 8px 24px rgba(20,184,166,0.25)', marginTop: 4 },
  spinner: { width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.6s linear infinite' },
};
