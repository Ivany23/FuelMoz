import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { createStations, simulateFuelChange, activityLog, notifications } from '../../data/mockData';
import OwnerSidebar from './OwnerSidebar';
import OwnerStats from './OwnerStats';
import OwnerStations from './OwnerStations';
import OwnerStationEdit from './OwnerStationEdit';
import { Bell, Users, Settings, Activity, Clock, RefreshCw } from 'lucide-react';

export default function OwnerDashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [stations, setStations] = useState(createStations());
  const [selectedStation, setSelectedStation] = useState(null);
  const [liveTime, setLiveTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setStations(prev => prev.map(st => ({
        ...st,
        fuel: {
          gasolina: { ...st.fuel.gasolina, level: simulateFuelChange(st.fuel.gasolina.level) },
          diesel: { ...st.fuel.diesel, level: simulateFuelChange(st.fuel.diesel.level) },
          petroleo: { ...st.fuel.petroleo, level: simulateFuelChange(st.fuel.petroleo.level) },
        },
        lastUpdate: 'agora mesmo',
      })));
      setLiveTime(new Date());
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const handleSelectStation = (st) => {
    setSelectedStation(st);
    setActiveMenu('stations');
  };

  const handleUpdateFuel = (id, newLevels) => {
    setStations(prev => prev.map(st => st.id === id ? {
      ...st,
      fuel: {
        gasolina: { ...st.fuel.gasolina, level: newLevels.gasolina },
        diesel: { ...st.fuel.diesel, level: newLevels.diesel },
        petroleo: { ...st.fuel.petroleo, level: newLevels.petroleo },
      }
    } : st));
  };

  const myStations = stations.filter(s => s.ownerId === user?.id || user?.role === 'admin');
  const currentStation = selectedStation ? stations.find(s => s.id === selectedStation.id) : null;

  const title = selectedStation ? currentStation?.name : activeMenu === 'dashboard' ? 'Dashboard' : activeMenu === 'stations' ? 'Minhas Bombas' : activeMenu === 'analytics' ? 'Análises' : activeMenu === 'activity' ? 'Actividades' : activeMenu === 'operators' ? 'Operadores' : activeMenu === 'notifications' ? 'Notificações' : 'Configurações';

  return (
    <div style={s.layout}>
      <OwnerSidebar user={user} activeMenu={activeMenu}
        setActiveMenu={(m) => { setActiveMenu(m); setSelectedStation(null); }} onLogout={onLogout} />

      <div style={s.main}>
        <div style={s.topBar}>
          <div>
            <h1 style={s.pageTitle}>{title}</h1>
            <p style={s.timeSub}>{liveTime.toLocaleString('pt-MZ', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}</p>
          </div>
          <div style={s.topRight}>
            <div style={s.liveBadge}><RefreshCw size={10} style={{ animation: 'spin 2s linear infinite' }} /> LIVE</div>
            {selectedStation && (
              <button onClick={() => setSelectedStation(null)} style={s.backLink}>← Voltar</button>
            )}
          </div>
        </div>

        {!selectedStation && activeMenu === 'dashboard' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <OwnerStats stations={myStations} />
            <h3 style={s.subTitle}>Visão Rápida das Bombas</h3>
            <OwnerStations stations={myStations} onSelectStation={handleSelectStation} />
          </motion.div>
        )}

        {!selectedStation && activeMenu === 'stations' && (
          <OwnerStations stations={myStations} onSelectStation={handleSelectStation} />
        )}

        {selectedStation && currentStation && (
          <OwnerStationEdit station={currentStation}
            onBack={() => setSelectedStation(null)} onUpdateFuel={handleUpdateFuel} />
        )}

        {!selectedStation && activeMenu === 'activity' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={s.logList}>
              {activityLog.map((log, i) => (
                <motion.div key={log.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }} style={s.logItem}>
                  <div style={{ ...s.logIcon, background: log.action.includes('Alerta') ? 'rgba(239,68,68,0.1)' : log.action.includes('Reabastecimento') ? 'rgba(34,197,94,0.1)' : 'rgba(59,130,246,0.1)' }}>
                    <Activity size={14} color={log.action.includes('Alerta') ? '#ef4444' : log.action.includes('Reabastecimento') ? '#22c55e' : '#3b82f6'} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={s.logAction}>{log.action} — {log.station}</p>
                    <p style={s.logSub}>{log.fuel} • {log.amount} • {log.user}</p>
                  </div>
                  <span style={s.logTime}><Clock size={10} /> {log.time}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {!selectedStation && activeMenu === 'analytics' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <OwnerStats stations={myStations} />
          </motion.div>
        )}

        {!selectedStation && activeMenu === 'notifications' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={s.logList}>
              {notifications.map((n, i) => (
                <motion.div key={n.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }} style={{ ...s.logItem, opacity: n.read ? 0.6 : 1 }}>
                  <div style={{ ...s.logIcon, background: n.type === 'alert' ? 'rgba(239,68,68,0.1)' : n.type === 'success' ? 'rgba(34,197,94,0.1)' : 'rgba(20,184,166,0.1)' }}>
                    <Bell size={14} color={n.type === 'alert' ? '#ef4444' : n.type === 'success' ? '#22c55e' : '#14b8a6'} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={s.logAction}>{n.text}</p>
                  </div>
                  <span style={s.logTime}>{n.time}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {!selectedStation && (activeMenu === 'operators' || activeMenu === 'settings') && (
          <div style={s.placeholder}>
            {activeMenu === 'operators' ? <Users size={44} color="#5a5a6e" /> : <Settings size={44} color="#5a5a6e" />}
            <p style={{ color: '#8b8b9e', marginTop: 10 }}>
              {activeMenu === 'operators' ? '3 operadores activos' : 'Configurações do sistema'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

const spinKf = document.createElement('style');
spinKf.textContent = `@keyframes spin{to{transform:rotate(360deg)}}`;
if (!document.querySelector('[data-spin-owner]')) { spinKf.setAttribute('data-spin-owner','1'); document.head.appendChild(spinKf); }

const s = {
  layout: { display: 'flex', minHeight: '100vh' },
  main: { flex: 1, marginLeft: 250, padding: '24px 28px' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  pageTitle: { fontSize: '1.4rem', fontWeight: 700, color: '#fff' },
  timeSub: { fontSize: '0.78rem', color: '#5a5a6e', marginTop: 2 },
  topRight: { display: 'flex', gap: 10, alignItems: 'center' },
  liveBadge: { display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', color: '#22c55e', fontSize: '0.7rem', fontWeight: 700 },
  backLink: { background: 'none', border: 'none', color: '#14b8a6', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500 },
  subTitle: { fontSize: '1rem', fontWeight: 600, marginBottom: 14, color: '#fff' },
  logList: { display: 'flex', flexDirection: 'column', gap: 6 },
  logItem: {
    display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
    borderRadius: 12, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)',
  },
  logIcon: { width: 34, height: 34, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  logAction: { fontSize: '0.85rem', fontWeight: 500, color: '#fff' },
  logSub: { fontSize: '0.72rem', color: '#5a5a6e', marginTop: 2 },
  logTime: { fontSize: '0.72rem', color: '#5a5a6e', display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' },
  placeholder: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    padding: 70, borderRadius: 20, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)',
  },
};
