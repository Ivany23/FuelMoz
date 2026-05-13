import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Fuel, Shield, User, UserPlus } from 'lucide-react';

export default function AuthChoice() {
  const navigate = useNavigate();

  return (
    <div style={s.container}>
      <div style={s.glow1}></div>
      <div style={s.glow2}></div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} style={s.card}>

        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }} style={s.logoIcon}>
          <Fuel size={32} color="#14b8a6" />
        </motion.div>

        <h1 style={s.title}>FuelMoz</h1>
        <p style={s.sub}>Combustível inteligente em Moçambique</p>

        <div style={s.options}>
          <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/login/admin')} style={s.optionCard}>
            <div style={s.optIconAdmin}><Shield size={24} color="#14b8a6" /></div>
            <h3 style={s.optTitle}>Administração</h3>
            <p style={s.optDesc}>Acesso para administradores e donos de bombas</p>
          </motion.button>

          <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/login/user')} style={s.optionCard}>
            <div style={s.optIconUser}><User size={24} color="#3b82f6" /></div>
            <h3 style={s.optTitle}>Utilizador</h3>
            <p style={s.optDesc}>Encontrar bombas com combustível perto de si</p>
          </motion.button>
        </div>

        <div style={s.divider}>
          <span style={s.divLine}></span>
          <span style={s.divText}>ou</span>
          <span style={s.divLine}></span>
        </div>

        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/register')} style={s.registerBtn}>
          <UserPlus size={18} />
          <span>Criar Nova Conta</span>
        </motion.button>
      </motion.div>
    </div>
  );
}

const s = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', padding: 20 },
  glow1: { position: 'absolute', top: '-15%', right: '-10%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle,rgba(20,184,166,0.08),transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' },
  glow2: { position: 'absolute', bottom: '-15%', left: '-10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle,rgba(59,130,246,0.06),transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' },
  card: { width: '100%', maxWidth: 440, background: 'rgba(17,17,24,0.85)', backdropFilter: 'blur(40px)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.06)', padding: '44px 36px', textAlign: 'center', zIndex: 10 },
  logoIcon: { width: 64, height: 64, borderRadius: 18, background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' },
  title: { fontFamily: "'Poppins',sans-serif", fontSize: '2.2rem', fontWeight: 700, background: 'linear-gradient(135deg,#14b8a6,#3b82f6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 6 },
  sub: { color: '#5a5a6e', fontSize: '0.88rem', marginBottom: 32 },
  options: { display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 },
  optionCard: { display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px', borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', width: '100%' },
  optIconAdmin: { width: 48, height: 48, borderRadius: 14, background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  optIconUser: { width: 48, height: 48, borderRadius: 14, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  optTitle: { fontSize: '1rem', fontWeight: 600, color: '#fff', marginBottom: 2 },
  optDesc: { fontSize: '0.78rem', color: '#5a5a6e' },
  divider: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 },
  divLine: { flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' },
  divText: { color: '#5a5a6e', fontSize: '0.8rem' },
  registerBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, width: '100%', padding: 14, borderRadius: 14, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '0.9rem', fontWeight: 500, cursor: 'pointer' },
};
