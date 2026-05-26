import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { createStations, simulateFuelChange, activityLog, notifications, getGroupInfo } from '../../data/mockData';
import OwnerSidebar from './OwnerSidebar';
import OwnerStats from './OwnerStats';
import OwnerStations from './OwnerStations';
import OwnerStationEdit from './OwnerStationEdit';
import OwnerMachines from './OwnerMachines';
import { Bell, Settings, Activity, Clock, RefreshCw } from 'lucide-react';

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
          gasolina: { ...st.fuel.gasolina, level: simulateFuelChange(st.fuel.gasolina.level, st.demand) },
          diesel: { ...st.fuel.diesel, level: simulateFuelChange(st.fuel.diesel.level, st.demand) },
          petroleo: { ...st.fuel.petroleo, level: simulateFuelChange(st.fuel.petroleo.level, st.demand) },
        },
        lastUpdate: 'agora mesmo',
      })));
      setLiveTime(new Date());
    }, 2000);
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
  const brandInfo = myStations.length > 0 ? getGroupInfo(myStations[0].group) : null;

  const title = selectedStation ? currentStation?.name : activeMenu === 'dashboard' ? 'Dashboard Global' : activeMenu === 'stations' ? 'Gestão de Bombas' : activeMenu === 'machines' ? 'Gestão de Máquinas' : activeMenu === 'analytics' ? 'Análise de Performance' : activeMenu === 'activity' ? 'Histórico de Actividade' : activeMenu === 'notifications' ? 'Notificações' : 'Definições';

  return (
    <div style={s.layout}>
      <OwnerSidebar user={user} activeMenu={activeMenu}
        setActiveMenu={(m) => { setActiveMenu(m); setSelectedStation(null); }} onLogout={onLogout} />

      <div style={s.main}>
        <div style={s.topBar}>
          <div>
            <div style={s.topContext}>
              {brandInfo && <span style={{ color: brandInfo.color, fontWeight: 700 }}>{brandInfo.name}</span>}
              <span style={{ color: '#5a5a6e' }}> • Painel do Proprietário</span>
            </div>
            <h1 style={s.pageTitle}>{title}</h1>
            <p style={s.timeSub}>{liveTime.toLocaleString('pt-MZ', { weekday: 'long', hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
          </div>
          <div style={s.topRight}>
            <div style={s.liveBadge}><RefreshCw size={10} style={{ animation: 'spin 2s linear infinite' }} /> EM DIRECTO</div>
            {selectedStation && (
              <button onClick={() => setSelectedStation(null)} style={s.backLink}>← Voltar à Lista</button>
            )}
          </div>
        </div>

        {!selectedStation && (activeMenu === 'dashboard' || activeMenu === 'analytics') && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <OwnerStats stations={myStations} />
            {activeMenu === 'dashboard' && (
              <>
                <h3 style={s.subTitle}>Minhas Unidades ({myStations.length}/2)</h3>
                <OwnerStations stations={myStations} onSelectStation={handleSelectStation} />
              </>
            )}
          </motion.div>
        )}

        {!selectedStation && activeMenu === 'stations' && (
          <OwnerStations stations={myStations} onSelectStation={handleSelectStation} />
        )}

        {!selectedStation && activeMenu === 'machines' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <OwnerMachines stations={myStations} />
          </motion.div>
        )}

        {selectedStation && currentStation && (
          <OwnerStationEdit station={currentStation}
            onBack={() => setSelectedStation(null)} onUpdateFuel={handleUpdateFuel} />
        )}

        {!selectedStation && activeMenu === 'activity' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={s.logList}>
            {activityLog.map((log, i) => (
              <motion.div key={log.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }} style={s.logItem}>
                <div style={{ ...s.logIcon, background: log.action.includes('Alerta') ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)' }}>
                  <Activity size={14} color={log.action.includes('Alerta') ? '#ef4444' : '#22c55e'} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={s.logAction}>{log.action} — {log.station}</p>
                  <p style={s.logSub}>{log.fuel} • {log.amount} • {log.user}</p>
                </div>
                <span style={s.logTime}><Clock size={10} /> {log.time}</span>
              </motion.div>
            ))}
          </motion.div>
        )}

        {!selectedStation && activeMenu === 'notifications' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={s.logList}>
            {notifications.map((n, i) => (
              <motion.div key={n.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }} style={{ ...s.logItem, opacity: n.read ? 0.6 : 1 }}>
                <div style={{ ...s.logIcon, background: n.type === 'alert' ? 'rgba(239,68,68,0.1)' : 'rgba(20,184,166,0.1)' }}>
                  <Bell size={14} color={n.type === 'alert' ? '#ef4444' : '#14b8a6'} />
                </div>
                <div style={{ flex: 1 }}><p style={s.logAction}>{n.text}</p></div>
                <span style={s.logTime}>{n.time}</span>
              </motion.div>
            ))}
          </motion.div>
        )}

        {!selectedStation && activeMenu === 'settings' && (
          <div style={s.placeholder}>
            <Settings size={44} color="#5a5a6e" />
            <p style={{ color: '#8b8b9e', marginTop: 10 }}>Configurações da Conta {user?.name}</p>
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  layout: { display: 'flex', minHeight: '100vh' },
  main: { flex: 1, marginLeft: 250, padding: '24px 28px', background: '#07070a' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  topContext: { fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4 },
  pageTitle: { fontSize: '1.6rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' },
  timeSub: { fontSize: '0.78rem', color: '#5a5a6e', marginTop: 2 },
  topRight: { display: 'flex', gap: 12, alignItems: 'center' },
  liveBadge: { display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 10, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', color: '#22c55e', fontSize: '0.7rem', fontWeight: 800 },
  backLink: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#14b8a6', padding: '6px 14px', borderRadius: 10, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 },
  subTitle: { fontSize: '1rem', fontWeight: 600, marginBottom: 14, color: '#fff', marginTop: 10 },
  logList: { display: 'flex', flexDirection: 'column', gap: 8 },
  logItem: { display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' },
  logIcon: { width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  logAction: { fontSize: '0.88rem', fontWeight: 600, color: '#fff' },
  logSub: { fontSize: '0.75rem', color: '#5a5a6e', marginTop: 2 },
  logTime: { fontSize: '0.75rem', color: '#5a5a6e', display: 'flex', alignItems: 'center', gap: 4 },
  placeholder: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 80, borderRadius: 24, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' },
};
