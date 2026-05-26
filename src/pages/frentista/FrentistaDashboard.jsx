import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  createStations, simulateFuelChange, simulateMachineConsumption,
  getTimeToEmpty, formatTimeToEmpty, findMostUrgentMachine,
  getMachineStatusInfo, getMachineFuelColor, getGroupInfo,
  formatNumber, generateSalesHistory, fuelPrices
} from '../../data/mockData';
import MachineMonitor from './MachineMonitor';
import SalesTracker from './SalesTracker';
import {
  LayoutDashboard, ShoppingCart, LogOut,
  RefreshCw, AlertTriangle, CheckCircle, Zap, Clock,
  Gauge, ChevronRight, Bell, Fuel
} from 'lucide-react';

export default function FrentistaDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [station, setStation] = useState(null);
  const [machines, setMachines] = useState([]);
  const [sales, setSales] = useState(generateSalesHistory());
  const [liveTime, setLiveTime] = useState(new Date());
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const allStations = createStations();
    const myStation = allStations.find(s => s.id === user?.stationId) || allStations[0];
    setStation(myStation);
    setMachines(myStation.machines || []);
  }, [user]);

  useEffect(() => {
    if (!station) return;
    const timer = setInterval(() => {
      setMachines(prev => {
        const updated = prev.map(m => simulateMachineConsumption(m));
        const newAlerts = [];
        updated.forEach(m => {
          m.fuels.forEach(f => {
            const timeLeft = getTimeToEmpty(f);
            if (f.status === 'critical') {
              newAlerts.push({ id: `${m.id}-${f.type}`, text: `${m.name} (${f.name}) CRÍTICO`, type: 'danger', time: formatTimeToEmpty(timeLeft) });
            } else if (f.status === 'low') {
              newAlerts.push({ id: `${m.id}-${f.type}`, text: `${m.name} (${f.name}) BAIXO`, type: 'warning', time: formatTimeToEmpty(timeLeft) });
            }
          });
        });
        setAlerts(newAlerts);
        return updated;
      });
      setStation(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          fuel: {
            gasolina: { ...prev.fuel.gasolina, level: simulateFuelChange(prev.fuel.gasolina.level, prev.demand) },
            diesel: { ...prev.fuel.diesel, level: simulateFuelChange(prev.fuel.diesel.level, prev.demand) },
            petroleo: { ...prev.fuel.petroleo, level: simulateFuelChange(prev.fuel.petroleo.level, prev.demand) },
          },
          lastUpdate: 'agora mesmo',
        };
      });
      setLiveTime(new Date());
    }, 2000);
    return () => clearInterval(timer);
  }, [station?.id]);

  useEffect(() => {
    if (machines.length === 0) return;
    const plates = ['MAA','MAB','MAC','MAD','MAE','MAF','MAG','MAH','MAI','MAJ','MBB','MBC','MCA','MCB','MDA','GAA','GAB','GAC','GBA','GBB'];
    const delay = 8000 + Math.random() * 7000;
    const autoSaleTimer = setTimeout(function generateAutoSale() {
      const activeMachines = machines.filter(m => m.fuels.some(f => f.status !== 'empty' && f.currentLiters > 5));
      if (activeMachines.length === 0) return;
      const machine = activeMachines[Math.floor(Math.random() * activeMachines.length)];
      const availableFuels = machine.fuels.filter(f => f.status !== 'empty' && f.currentLiters > 5);
      if (availableFuels.length === 0) return;
      const fuel = availableFuels[Math.floor(Math.random() * availableFuels.length)];
      const maxL = Math.min(60, Math.floor(fuel.currentLiters * 0.3));
      const liters = Math.round((3 + Math.random() * Math.max(1, maxL)) * 10) / 10;
      const price = fuelPrices[fuel.type]?.price || 0;
      const total = Math.round(liters * price * 100) / 100;
      const platePrefix = plates[Math.floor(Math.random() * plates.length)];
      const plateNum = 100 + Math.floor(Math.random() * 900);
      const sale = {
        id: `auto-${Date.now()}`,
        time: new Date().toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        fuelType: fuel.type,
        fuelTypeName: fuel.name,
        liters,
        total,
        machineId: machine.id,
        machineName: machine.name,
        plate: `${platePrefix}-${plateNum}`,
      };
      handleSale(sale);
    }, delay);
    return () => clearTimeout(autoSaleTimer);
  }, [machines, sales.length]);

  const handleSale = (sale) => {
    setMachines(prev => prev.map(m => {
      if (m.id === sale.machineId) {
        return {
          ...m,
          fuels: m.fuels.map(f => f.type === sale.fuelType 
            ? { ...f, currentLiters: Math.max(0, f.currentLiters - sale.liters) }
            : f)
        };
      }
      return m;
    }));
    setSales(prev => [sale, ...prev]);
  };

  if (!station) return null;

  const brandInfo = getGroupInfo(station.group);
  
  // Aggregate stats based on new multipoint structure
  const urgentInfo = findMostUrgentMachine(machines);
  const urgentMachine = urgentInfo?.machine;
  const urgentFuel = urgentInfo?.fuel;
  
  let activeHosesCount = 0;
  let totalHosesCount = 0;
  let criticalCount = 0;
  let totalLiters = 0;

  machines.forEach(m => {
    m.fuels.forEach(f => {
      totalHosesCount++;
      totalLiters += f.currentLiters;
      if (f.status !== 'empty') activeHosesCount++;
      if (f.status === 'critical' || f.status === 'empty') criticalCount++;
    });
  });

  const todaySales = sales.reduce((sum, s) => sum + s.total, 0);
  const todayLiters = sales.reduce((sum, s) => sum + (s.liters || 0), 0);

  const tabs = [
    { id: 'overview', label: 'Visão Geral', icon: <LayoutDashboard size={16} /> },
    { id: 'machines', label: 'Monitores', icon: <Gauge size={16} /> },
    { id: 'sales', label: 'Terminal de Venda', icon: <ShoppingCart size={16} /> },
  ];

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.headerLeft}>
          <div style={s.avatar}>{user?.name?.charAt(0).toUpperCase() || 'F'}</div>
          <div>
            <p style={s.greeting}>Gestão Operacional</p>
            <p style={s.stationName}>
              <span style={{ color: brandInfo?.color, fontWeight: 800 }}>{brandInfo?.name}</span>
              <span style={s.sep}>•</span>
              {station.name}
            </p>
          </div>
        </div>
        <div style={s.headerRight}>
          <div style={s.liveBadge}>
            <RefreshCw size={12} style={{ animation: 'spin 2s linear infinite' }} />
            REAL-TIME
          </div>
          <div style={s.timeBadge}>
            <Clock size={14} />
            {liveTime.toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <button onClick={onLogout} style={s.logoutBtn} title="Encerrar Turno">
            <LogOut size={16} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {urgentMachine && urgentFuel && (
          <motion.div
            initial={{ opacity: 0, y: -20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            style={s.urgentBanner}
          >
            <div style={s.urgentLeft}>
              <div style={s.urgentIconWrap}>
                <AlertTriangle size={20} color="#ef4444" />
              </div>
              <div>
                <p style={s.urgentTitle}>Atenção Necessária</p>
                <p style={s.urgentSub}>
                  O abastecimento de <strong>{urgentFuel.name}</strong> na <strong>{urgentMachine.name}</strong> atinge o nível zero em{' '}
                  <strong style={{color: '#fff'}}>{formatTimeToEmpty(getTimeToEmpty(urgentFuel))}</strong>. ({Math.round(urgentFuel.currentLiters)} L restantes)
                </p>
              </div>
            </div>
            <div style={s.urgentCountdown}>
              <motion.span
                key={urgentFuel.currentLiters}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={s.urgentTime}
              >
                {formatTimeToEmpty(getTimeToEmpty(urgentFuel))}
              </motion.span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={s.statsGrid}>
        <div style={s.statCard}>
          <div style={s.statIconBox}><Fuel size={18} color="#22c55e" /></div>
          <div>
            <motion.p key={totalLiters} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={s.statVal}>
              {formatNumber(Math.round(totalLiters))} L
            </motion.p>
            <p style={s.statLabel}>Volume Total (Mangueiras)</p>
          </div>
        </div>
        <div style={s.statCard}>
          <div style={s.statIconBox}><Gauge size={18} color="#3b82f6" /></div>
          <div>
            <p style={s.statVal}>{activeHosesCount}/{totalHosesCount}</p>
            <p style={s.statLabel}>Mangueiras Operacionais</p>
          </div>
        </div>
        <div style={s.statCard}>
          <div style={s.statIconBox}>
            {criticalCount > 0 ? <AlertTriangle size={18} color="#ef4444" /> : <CheckCircle size={18} color="#14b8a6" />}
          </div>
          <div>
            <p style={{ ...s.statVal, color: criticalCount > 0 ? '#ef4444' : '#14b8a6' }}>{criticalCount}</p>
            <p style={s.statLabel}>{criticalCount > 0 ? 'Alertas Críticos' : 'Status Normal'}</p>
          </div>
        </div>
        <div style={s.statCard}>
          <div style={s.statIconBox}><Zap size={18} color="#eab308" /></div>
          <div>
            <motion.p key={Math.round(todaySales)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={s.statVal}>
              {formatNumber(Math.round(todaySales))} MT
            </motion.p>
            <p style={s.statLabel}>Receita do Turno</p>
          </div>
        </div>
      </div>

      <div style={s.tabBar}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              ...s.tabBtn,
              background: activeTab === tab.id ? 'rgba(255,255,255,0.08)' : 'transparent',
              color: activeTab === tab.id ? '#fff' : '#8b8b9e',
              borderBottom: activeTab === tab.id ? '2px solid #14b8a6' : '2px solid transparent',
            }}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div style={s.sectionHeader}>
              <Gauge size={18} color="#14b8a6" />
              <h3 style={s.sectionTitle}>Estado Multiponto das Máquinas</h3>
              <button onClick={() => setActiveTab('machines')} style={s.seeAllBtn}>
                Monitoramento Completo <ChevronRight size={14} />
              </button>
            </div>
            
            <div style={s.miniMachineGrid}>
              {machines.map((m, i) => {
                const hasUrgent = m.fuels.some(f => f.status === 'critical');
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    style={{
                      ...s.miniCard,
                      borderColor: hasUrgent ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.06)',
                      boxShadow: hasUrgent ? 'inset 0 0 20px rgba(239,68,68,0.05)' : 'none',
                    }}
                  >
                    {hasUrgent && (
                      <div style={s.urgentDot} />
                    )}
                    <div style={s.miniTop}>
                      <Gauge size={16} color="#8b8b9e" />
                      <span style={s.miniName}>{m.name}</span>
                    </div>
                    
                    <div style={s.miniFuels}>
                      {m.fuels.map(f => {
                        const pct = f.capacity > 0 ? f.currentLiters / f.capacity : 0;
                        const color = getMachineFuelColor(pct);
                        return (
                          <div key={f.type} style={s.miniFuelRow}>
                            <div style={s.miniFuelHeader}>
                              <span style={s.miniFuelName}>{f.name}</span>
                              <span style={s.miniFuelLiters}>{Math.round(f.currentLiters)} L</span>
                            </div>
                            <div style={s.miniBarBg}>
                              <motion.div
                                animate={{ width: `${pct * 100}%` }}
                                transition={{ duration: 0.5 }}
                                style={{ ...s.miniBarFill, background: color }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {activeTab === 'machines' && (
          <motion.div key="machines" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <MachineMonitor machines={machines} urgentMachineId={urgentMachine?.id} urgentFuelId={urgentFuel?.type} />
          </motion.div>
        )}

        {activeTab === 'sales' && (
          <motion.div key="sales" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <SalesTracker 
              machines={machines} 
              sales={sales} 
              onSale={handleSale} 
              todayTotal={todaySales} 
              todayLiters={todayLiters} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#0a0a0f', color: '#fff', padding: '24px 32px', fontFamily: '"Inter", sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 16 },
  avatar: { width: 44, height: 44, borderRadius: 14, background: 'linear-gradient(135deg, #14b8a6, #0d9488)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 800, color: '#fff', boxShadow: '0 8px 20px rgba(20,184,166,0.3)' },
  greeting: { fontSize: '0.85rem', color: '#8b8b9e', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 },
  stationName: { fontSize: '1.4rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 },
  sep: { color: '#5a5a6e', fontSize: '1rem' },
  headerRight: { display: 'flex', alignItems: 'center', gap: 12 },
  liveBadge: { display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 20, background: 'rgba(34,197,94,0.1)', color: '#22c55e', fontSize: '0.7rem', fontWeight: 800, letterSpacing: 1, border: '1px solid rgba(34,197,94,0.2)' },
  timeBadge: { display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 12, background: 'rgba(255,255,255,0.03)', color: '#fff', fontSize: '0.85rem', fontWeight: 600, border: '1px solid rgba(255,255,255,0.05)' },
  logoutBtn: { width: 36, height: 36, borderRadius: 10, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' },
  
  urgentBanner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderRadius: 16, background: 'linear-gradient(90deg, rgba(239,68,68,0.1) 0%, rgba(239,68,68,0.02) 100%)', border: '1px solid rgba(239,68,68,0.2)', marginBottom: 24 },
  urgentLeft: { display: 'flex', alignItems: 'center', gap: 16 },
  urgentIconWrap: { width: 40, height: 40, borderRadius: 12, background: 'rgba(239,68,68,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  urgentTitle: { fontSize: '0.9rem', fontWeight: 800, color: '#ef4444', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 },
  urgentSub: { fontSize: '0.85rem', color: '#a1a1aa' },
  urgentCountdown: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end' },
  urgentTime: { fontSize: '1.4rem', fontWeight: 800, color: '#ef4444', fontVariantNumeric: 'tabular-nums' },

  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 },
  statCard: { display: 'flex', alignItems: 'center', gap: 16, padding: '20px', borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)' },
  statIconBox: { width: 44, height: 44, borderRadius: 12, background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  statVal: { fontSize: '1.4rem', fontWeight: 800, color: '#fff', fontVariantNumeric: 'tabular-nums' },
  statLabel: { fontSize: '0.75rem', color: '#8b8b9e', fontWeight: 500, marginTop: 4 },

  tabBar: { display: 'flex', gap: 8, marginBottom: 24, borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: 0 },
  tabBtn: { display: 'flex', alignItems: 'center', gap: 8, padding: '12px 20px', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', borderTopLeftRadius: 8, borderTopRightRadius: 8, borderTop: 'none', borderLeft: 'none', borderRight: 'none' },

  sectionHeader: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 },
  sectionTitle: { fontSize: '1.1rem', fontWeight: 700, color: '#fff' },
  seeAllBtn: { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: '#14b8a6', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' },

  miniMachineGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16, marginBottom: 24 },
  miniCard: { padding: '20px', borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid', position: 'relative', overflow: 'hidden' },
  urgentDot: { position: 'absolute', top: 16, right: 16, width: 8, height: 8, borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 10px #ef4444' },
  miniTop: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid rgba(255,255,255,0.05)' },
  miniName: { fontSize: '0.95rem', fontWeight: 700, color: '#fff' },
  
  miniFuels: { display: 'flex', flexDirection: 'column', gap: 12 },
  miniFuelRow: { display: 'flex', flexDirection: 'column', gap: 6 },
  miniFuelHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  miniFuelName: { fontSize: '0.75rem', fontWeight: 600, color: '#8b8b9e' },
  miniFuelLiters: { fontSize: '0.8rem', fontWeight: 700, color: '#fff', fontVariantNumeric: 'tabular-nums' },
  miniBarBg: { height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' },
  miniBarFill: { height: '100%', borderRadius: 3 },
};
