import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { users } from '../../data/mockData';
import { Shield, Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react';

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
      // Strict role check for this entry point
      const user = users.find(u => u.email === email && u.password === password && (u.role === 'admin' || u.role === 'owner'));
      if (user) {
        onLogin(user);
      } else {
        setError('Credenciais inválidas ou sem permissão administrativa');
      }
      setLoading(false);
    }, 800);
  };

  return (
    <div style={s.container}>
      <div style={s.glow}></div>
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} style={s.card}>
        
        <div style={s.iconBox}><Shield size={32} color="#14b8a6" /></div>
        <h2 style={s.title}>Painel Corporativo</h2>
        <p style={s.sub}>Portal exclusivo para proprietários de bombas</p>

        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.inputWrap}>
            <Mail size={16} color="#5a5a6e" style={s.inputIcon} />
            <input type="email" placeholder="Email corporativo" value={email} onChange={e => setEmail(e.target.value)} style={s.input} required />
          </div>
          <div style={s.inputWrap}>
            <Lock size={16} color="#5a5a6e" style={s.inputIcon} />
            <input type={showPw ? 'text' : 'password'} placeholder="Palavra-passe" value={password} onChange={e => setPassword(e.target.value)} style={s.input} required />
            <button type="button" onClick={() => setShowPw(!showPw)} style={s.eyeBtn}>
              {showPw ? <EyeOff size={16} color="#5a5a6e" /> : <Eye size={16} color="#5a5a6e" />}
            </button>
          </div>

          {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={s.error}>{error}</motion.p>}

          <button type="button" style={s.forgot}>Recuperar acesso corporativo</button>

          <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            style={{ ...s.submitBtn, opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? <div style={s.spinner}></div> : <><LogIn size={18} /><span>Aceder ao Painel</span></>}
          </motion.button>
        </form>

        <div style={s.warningBox}>
          <p style={s.warningText}>Este portal é monitorizado. Acessos não autorizados são proibidos.</p>
        </div>
      </motion.div>
    </div>
  );
}

const s = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', background: '#07070a', padding: 20 },
  glow: { position: 'absolute', top: '10%', right: '10%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle,rgba(20,184,166,0.08),transparent 70%)', filter: 'blur(80px)', pointerEvents: 'none' },
  card: { width: '100%', maxWidth: 420, background: 'rgba(17,17,24,0.9)', backdropFilter: 'blur(40px)', borderRadius: 32, border: '1px solid rgba(255,255,255,0.06)', padding: '48px 36px', textAlign: 'center', zIndex: 10 },
  iconBox: { width: 64, height: 64, borderRadius: 20, background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' },
  title: { fontSize: '1.7rem', fontWeight: 800, color: '#fff', marginBottom: 6, letterSpacing: '-0.5px' },
  sub: { fontSize: '0.88rem', color: '#5a5a6e', marginBottom: 36 },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  inputWrap: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: { position: 'absolute', left: 16, pointerEvents: 'none' },
  input: { width: '100%', padding: '16px 16px 16px 48px', borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.95rem', outline: 'none' },
  eyeBtn: { position: 'absolute', right: 14, background: 'none', border: 'none', cursor: 'pointer', display: 'flex' },
  error: { color: '#ef4444', fontSize: '0.8rem', textAlign: 'left', marginTop: 4 },
  forgot: { background: 'none', border: 'none', color: '#14b8a6', fontSize: '0.8rem', textAlign: 'right', cursor: 'pointer', padding: 0, fontWeight: 500 },
  submitBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 16, borderRadius: 16, background: 'linear-gradient(135deg,#14b8a6,#0d9488)', color: '#fff', fontSize: '1rem', fontWeight: 700, border: 'none', cursor: 'pointer', boxShadow: '0 8px 32px rgba(20,184,166,0.25)', marginTop: 10 },
  warningBox: { marginTop: 32, padding: '12px 16px', borderRadius: 12, background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.1)' },
  warningText: { fontSize: '0.7rem', color: '#ef4444', opacity: 0.8 },
  spinner: { width: 22, height: 22, border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.6s linear infinite' },
};
