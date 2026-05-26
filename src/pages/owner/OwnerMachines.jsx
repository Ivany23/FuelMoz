import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  getTimeToEmpty, formatTimeToEmpty, getMachineStatusInfo, getMachineFuelColor,
  formatNumber, simulateMachineConsumption
} from '../../data/mockData';
import {
  Gauge, AlertTriangle, Plus, Edit,
  Trash2, Power, Search, TrendingDown, Clock, Droplets
} from 'lucide-react';

export default function OwnerMachines({ stations }) {
  const [machinesList, setMachinesList] = useState([]);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // all, urgent, active, empty
  const [liveTime, setLiveTime] = useState(new Date());

  useEffect(() => {
    let allMachines = [];
    stations.forEach(station => {
      if (station.machines) {
        station.machines.forEach(m => {
          allMachines.push({ ...m, stationName: station.name, stationId: station.id });
        });
      }
    });
    setMachinesList(allMachines);
  }, [stations]);

  useEffect(() => {
    const timer = setInterval(() => {
      setMachinesList(prev => prev.map(m => {
        const updated = simulateMachineConsumption(m);
        return { ...updated, stationName: m.stationName, stationId: m.stationId };
      }));
      setLiveTime(new Date());
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const filteredMachines = machinesList.filter(m => {
    if (search && !m.name.toLowerCase().includes(search.toLowerCase()) && !m.stationName.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    
    const hasUrgent = m.fuels.some(f => f.status === 'critical');
    const hasEmpty = m.fuels.some(f => f.status === 'empty');
    
    if (activeFilter === 'urgent') return hasUrgent;
    if (activeFilter === 'empty') return hasEmpty;
    if (activeFilter === 'active') return !hasUrgent && !hasEmpty;
    return true;
  }).sort((a, b) => {
    const aUrgent = a.fuels.some(f => f.status === 'critical' || f.status === 'empty') ? 1 : 0;
    const bUrgent = b.fuels.some(f => f.status === 'critical' || f.status === 'empty') ? 1 : 0;
    return bUrgent - aUrgent;
  });

  const urgentCount = machinesList.filter(m => m.fuels.some(f => f.status === 'critical')).length;
  const emptyCount = machinesList.filter(m => m.fuels.some(f => f.status === 'empty')).length;

  return (
    <div style={s.container}>
      <div style={s.header}>
        <div>
          <h2 style={s.title}>Gestão Multiponto</h2>
          <p style={s.subtitle}>Monitorização centralizada das bombas e mangueiras</p>
        </div>
        <button style={s.addBtn}><Plus size={16} /> Registar Nova Bomba</button>
      </div>

      <div style={s.controlsRow}>
        <div style={s.statsGroup}>
          <div style={s.statBadge}>
            <Gauge size={14} color="#3b82f6" /> {machinesList.length} Bombas
          </div>
          <div style={{ ...s.statBadge, background: urgentCount > 0 ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.03)', color: urgentCount > 0 ? '#ef4444' : '#fff', borderColor: urgentCount > 0 ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.06)' }}>
            <AlertTriangle size={14} color={urgentCount > 0 ? '#ef4444' : '#5a5a6e'} /> {urgentCount} Alertas
          </div>
          <div style={{ ...s.statBadge, background: emptyCount > 0 ? 'rgba(107,114,128,0.2)' : 'rgba(255,255,255,0.03)' }}>
            <Power size={14} color="#6b7280" /> {emptyCount} Vazias
          </div>
        </div>

        <div style={s.searchFilterGroup}>
          <div style={s.searchBox}>
            <Search size={14} color="#5a5a6e" />
            <input
              type="text"
              placeholder="Pesquisar máquina ou posto..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={s.searchInput}
            />
          </div>
          <select style={s.filterSelect} value={activeFilter} onChange={e => setActiveFilter(e.target.value)}>
            <option value="all">Todas as Bombas</option>
            <option value="active">Operacionais</option>
            <option value="urgent">Requer Atenção</option>
            <option value="empty">Esgotadas</option>
          </select>
        </div>
      </div>

      <div style={s.grid}>
        {filteredMachines.map((m, i) => {
          const hasUrgent = m.fuels.some(f => f.status === 'critical');
          
          return (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              style={{
                ...s.card,
                borderColor: hasUrgent ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.05)',
                boxShadow: hasUrgent ? 'inset 0 0 20px rgba(239,68,68,0.05)' : 'none',
              }}
            >
              <div style={s.cardTop}>
                <div style={s.machineInfo}>
                  <div style={s.mIconWrap}>
                    <Gauge size={20} color={hasUrgent ? '#ef4444' : '#14b8a6'} />
                  </div>
                  <div>
                    <h3 style={s.mName}>{m.name}</h3>
                    <p style={s.mStation}>{m.stationName}</p>
                  </div>
                </div>
                <div style={s.actions}>
                  <button style={s.actionBtn}><Edit size={14} /></button>
                  <button style={{ ...s.actionBtn, color: '#ef4444' }}><Trash2 size={14} /></button>
                </div>
              </div>

              <div style={s.fuelsList}>
                {m.fuels.map(f => {
                  const pct = f.capacity > 0 ? f.currentLiters / f.capacity : 0;
                  const color = getMachineFuelColor(pct);
                  const isFuelUrgent = f.status === 'critical';
                  const statusInfo = getMachineStatusInfo(f.status);
                  const timeToEmpty = getTimeToEmpty(f);

                  return (
                    <div key={f.type} style={{ ...s.fuelRow, borderLeftColor: color }}>
                      <div style={s.fuelRowHeader}>
                        <div style={s.fuelNameBlock}>
                          <Droplets size={12} color={color} />
                          <span style={s.fuelName}>{f.name}</span>
                        </div>
                        <span style={{ ...s.statusTag, background: statusInfo.bg, color: statusInfo.color, borderColor: statusInfo.border }}>
                          {statusInfo.label}
                        </span>
                      </div>

                      <div style={s.barWrap}>
                        <div style={s.barBg}>
                          <motion.div
                            animate={{ width: `${pct * 100}%` }}
                            transition={{ duration: 0.5 }}
                            style={{ ...s.barFill, background: color }}
                          />
                        </div>
                      </div>

                      <div style={s.metricsRow}>
                        <div style={s.metric}>
                          <span style={s.metricValLiters}>{formatNumber(Math.round(f.currentLiters))} L</span>
                          <span style={s.metricCap}>/ {f.capacity} L</span>
                        </div>
                        <div style={s.metric}>
                          <TrendingDown size={12} color="#5a5a6e" />
                          <span style={s.metricValSec}>{f.consumptionRate} L/h</span>
                        </div>
                        <div style={s.metric}>
                          <Clock size={12} color={isFuelUrgent ? '#ef4444' : '#5a5a6e'} />
                          <span style={{ ...s.metricValSec, color: isFuelUrgent ? '#ef4444' : '#a1a1aa' }}>
                            {formatTimeToEmpty(timeToEmpty)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

const s = {
  container: { padding: '10px 0' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: '1.5rem', fontWeight: 800, color: '#fff', marginBottom: 4 },
  subtitle: { fontSize: '0.9rem', color: '#8b8b9e' },
  addBtn: {
    display: 'flex', alignItems: 'center', gap: 8, padding: '12px 18px', borderRadius: 12,
    background: '#14b8a6', color: '#fff', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
    border: 'none', boxShadow: '0 4px 14px rgba(20,184,166,0.2)', transition: 'transform 0.2s'
  },

  controlsRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 14 },
  statsGroup: { display: 'flex', gap: 12 },
  statBadge: {
    display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 10,
    background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)',
    fontSize: '0.85rem', fontWeight: 600, color: '#fff',
  },
  searchFilterGroup: { display: 'flex', gap: 12 },
  searchBox: {
    display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', borderRadius: 12,
    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
  },
  searchInput: { background: 'none', border: 'none', color: '#fff', padding: '12px 0', outline: 'none', fontSize: '0.85rem', width: 220 },
  filterSelect: {
    padding: '10px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)', color: '#fff', outline: 'none', fontSize: '0.85rem', cursor: 'pointer',
  },

  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 },
  card: { padding: '24px', borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.05)' },
  machineInfo: { display: 'flex', gap: 14, alignItems: 'center' },
  mIconWrap: { width: 44, height: 44, borderRadius: 12, background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  mName: { fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginBottom: 2 },
  mStation: { fontSize: '0.8rem', color: '#a1a1aa', fontWeight: 500 },
  actions: { display: 'flex', gap: 6 },
  actionBtn: { width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#8b8b9e', border: 'none', transition: 'all 0.2s' },

  fuelsList: { display: 'flex', flexDirection: 'column', gap: 16 },
  fuelRow: { display: 'flex', flexDirection: 'column', gap: 8, paddingLeft: 12, borderLeft: '3px solid', background: 'rgba(255,255,255,0.01)', padding: '12px 16px', borderRadius: '0 12px 12px 0' },
  fuelRowHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  fuelNameBlock: { display: 'flex', alignItems: 'center', gap: 6 },
  fuelName: { fontSize: '0.8rem', fontWeight: 700, color: '#e4e4e7', textTransform: 'uppercase' },
  statusTag: { padding: '3px 8px', borderRadius: 6, fontSize: '0.65rem', fontWeight: 700, border: '1px solid', textTransform: 'uppercase' },

  barWrap: { width: '100%' },
  barBg: { height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },

  metricsRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  metric: { display: 'flex', alignItems: 'center', gap: 4 },
  metricValLiters: { fontSize: '0.9rem', fontWeight: 800, color: '#fff', fontVariantNumeric: 'tabular-nums' },
  metricCap: { fontSize: '0.7rem', color: '#71717a', fontWeight: 600 },
  metricValSec: { fontSize: '0.75rem', fontWeight: 600, color: '#a1a1aa' },
};
