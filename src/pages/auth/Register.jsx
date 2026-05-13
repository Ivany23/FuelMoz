import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus, User, Mail, Lock, ArrowLeft, Check } from 'lucide-react';

export default function Register({ onLogin }) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccess(true);
    setTimeout(() => {
      const newUser = { id: Date.now(), name, email, password, role, avatar: name[0]?.toUpperCase() || 'U' };
      onLogin(newUser);
      navigate(role === 'owner' ? '/owner' : '/dashboard');
    }, 1200);
  };

  return (
    <div style={s.container}>
      <div style={s.glow}></div>
      <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} style={s.card}>
        <button onClick={() => navigate('/')} style={s.backBtn}><ArrowLeft size={18} /></button>

        <div style={s.iconBox}><UserPlus size={28} color="#8b5cf6" /></div>
        <h2 style={s.title}>Criar Conta</h2>
        <p style={s.sub}>Junte-se ao FuelMoz</p>

        {success ? (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={s.successBox}>
            <Check size={40} color="#22c55e" />
            <p style={{ color: '#22c55e', fontWeight: 600, marginTop: 10 }}>Conta criada com sucesso!</p>
            <p style={{ color: '#5a5a6e', fontSize: '0.8rem' }}>Redirecionando...</p>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} style={s.form}>
            <div style={s.inputWrap}>
              <User size={16} color="#5a5a6e" style={s.inputIcon} />
              <input type="text" placeholder="Nome completo" value={name} onChange={e => setName(e.target.value)} style={s.input} required />
            </div>
            <div style={s.inputWrap}>
              <Mail size={16} color="#5a5a6e" style={s.inputIcon} />
              <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} style={s.input} required />
            </div>
            <div style={s.inputWrap}>
              <Lock size={16} color="#5a5a6e" style={s.inputIcon} />
              <input type="password" placeholder="Palavra-passe" value={password} onChange={e => setPassword(e.target.value)} style={s.input} required />
            </div>

            <div style={s.roleWrap}>
              <p style={s.roleLabel}>Tipo de conta</p>
              <div style={s.roleOptions}>
                <button type="button" onClick={() => setRole('user')}
                  style={{ ...s.roleBtn, background: role === 'user' ? 'rgba(59,130,246,0.1)' : 'rgba(255,255,255,0.03)', borderColor: role === 'user' ? 'rgba(59,130,246,0.3)' : 'rgba(255,255,255,0.06)', color: role === 'user' ? '#3b82f6' : '#8b8b9e' }}>
                  Utilizador
                </button>
                <button type="button" onClick={() => setRole('owner')}
                  style={{ ...s.roleBtn, background: role === 'owner' ? 'rgba(20,184,166,0.1)' : 'rgba(255,255,255,0.03)', borderColor: role === 'owner' ? 'rgba(20,184,166,0.3)' : 'rgba(255,255,255,0.06)', color: role === 'owner' ? '#14b8a6' : '#8b8b9e' }}>
                  Dono de Bomba
                </button>
              </div>
            </div>

            <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} style={s.submitBtn}>
              <UserPlus size={16} /><span>Criar Conta</span>
            </motion.button>
          </form>
        )}

        <p style={s.loginText}>Já tem conta? <button onClick={() => navigate('/')} style={s.loginLink}>Entrar</button></p>
      </motion.div>
    </div>
  );
}

const s = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', padding: 20 },
  glow: { position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle,rgba(139,92,246,0.06),transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' },
  card: { width: '100%', maxWidth: 400, background: 'rgba(17,17,24,0.85)', backdropFilter: 'blur(40px)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.06)', padding: '40px 32px', textAlign: 'center', zIndex: 10, position: 'relative' },
  backBtn: { position: 'absolute', top: 16, left: 16, width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b8b9e', cursor: 'pointer' },
  iconBox: { width: 56, height: 56, borderRadius: 16, background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' },
  title: { fontSize: '1.4rem', fontWeight: 700, color: '#fff', marginBottom: 4 },
  sub: { fontSize: '0.82rem', color: '#5a5a6e', marginBottom: 28 },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  inputWrap: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: { position: 'absolute', left: 14, pointerEvents: 'none' },
  input: { width: '100%', padding: '13px 14px 13px 42px', borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.9rem' },
  roleWrap: { marginTop: 4 },
  roleLabel: { fontSize: '0.78rem', color: '#8b8b9e', textAlign: 'left', marginBottom: 8 },
  roleOptions: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 },
  roleBtn: { padding: '10px 12px', borderRadius: 10, border: '1px solid', fontSize: '0.82rem', fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s' },
  submitBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 14, background: 'linear-gradient(135deg,#8b5cf6,#7c3aed)', color: '#fff', fontSize: '0.92rem', fontWeight: 600, border: 'none', cursor: 'pointer', boxShadow: '0 8px 24px rgba(139,92,246,0.25)', marginTop: 4 },
  successBox: { padding: '40px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  loginText: { fontSize: '0.8rem', color: '#5a5a6e', marginTop: 18 },
  loginLink: { background: 'none', border: 'none', color: '#8b5cf6', cursor: 'pointer', fontWeight: 500, fontSize: '0.8rem' },
};
