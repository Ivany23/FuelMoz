import React from 'react';
import { Fuel, LayoutDashboard, Bell, Settings, Users, LogOut, BarChart3, Activity, Gauge } from 'lucide-react';

export default function OwnerSidebar({ user, activeMenu, setActiveMenu, onLogout }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'stations', label: 'Minhas Bombas', icon: <Fuel size={18} /> },
    { id: 'machines', label: 'Máquinas', icon: <Gauge size={18} /> },
    { id: 'analytics', label: 'Análises', icon: <BarChart3 size={18} /> },
    { id: 'activity', label: 'Actividades', icon: <Activity size={18} /> },
    { id: 'notifications', label: 'Notificações', icon: <Bell size={18} /> },
    { id: 'settings', label: 'Configurações', icon: <Settings size={18} /> },
  ];

  return (
    <div style={s.sidebar}>
      <div style={s.logoRow}>
        <Fuel size={22} color="#14b8a6" />
        <span style={s.logoText}>FuelMoz</span>
      </div>
      <p style={s.roleLabel}>Painel do Proprietário</p>

      <nav style={s.nav}>
        {menuItems.map(m => (
          <button key={m.id} onClick={() => setActiveMenu(m.id)}
            style={{
              ...s.menuBtn,
              background: activeMenu === m.id ? 'rgba(20,184,166,0.1)' : 'transparent',
              color: activeMenu === m.id ? '#14b8a6' : '#8b8b9e',
              borderColor: activeMenu === m.id ? 'rgba(20,184,166,0.2)' : 'transparent',
            }}>
            {m.icon}<span>{m.label}</span>
          </button>
        ))}
      </nav>

      <div style={s.bottom}>
        <div style={s.userBox}>
          <div style={s.avatar}>{user?.avatar || 'D'}</div>
          <div style={{ flex: 1 }}>
            <p style={s.userName}>{user?.name || 'Dono'}</p>
            <p style={s.userRole}>Proprietário</p>
          </div>
        </div>
        <button onClick={onLogout} style={s.logoutBtn}><LogOut size={16} /> Sair</button>
      </div>
    </div>
  );
}

const s = {
  sidebar: {
    width: 250, padding: '24px 16px', display: 'flex', flexDirection: 'column',
    background: 'rgba(17,17,24,0.95)', borderRight: '1px solid rgba(255,255,255,0.05)',
    position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50,
  },
  logoRow: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 },
  logoText: {
    fontFamily: "'Poppins',sans-serif", fontSize: '1.3rem', fontWeight: 700,
    background: 'linear-gradient(135deg,#14b8a6,#3b82f6)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  roleLabel: { fontSize: '0.7rem', color: '#5a5a6e', marginBottom: 24 },
  nav: { display: 'flex', flexDirection: 'column', gap: 3, flex: 1 },
  menuBtn: {
    display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
    borderRadius: 10, border: '1px solid', fontSize: '0.85rem', fontWeight: 500,
    cursor: 'pointer', transition: 'all 0.2s', background: 'none',
  },
  bottom: { borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 14, marginTop: 8 },
  userBox: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 },
  avatar: {
    width: 34, height: 34, borderRadius: 10,
    background: 'linear-gradient(135deg,#14b8a6,#3b82f6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: '0.8rem', color: '#fff',
  },
  userName: { fontSize: '0.82rem', fontWeight: 600, color: '#fff' },
  userRole: { fontSize: '0.7rem', color: '#5a5a6e' },
  logoutBtn: {
    display: 'flex', alignItems: 'center', gap: 8, width: '100%',
    padding: '9px 12px', borderRadius: 10,
    background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)',
    color: '#ef4444', fontSize: '0.8rem', fontWeight: 500, cursor: 'pointer',
  },
};
