import React from 'react';
import { motion } from 'framer-motion';
import {
  getTimeToEmpty, formatTimeToEmpty, getMachineStatusInfo, getMachineFuelColor, formatNumber
} from '../../data/mockData';
import {
  Clock, TrendingDown, Gauge, AlertTriangle, Activity, Fuel, Droplets
} from 'lucide-react';

export default function MachineMonitor({ machines, urgentMachineId, urgentFuelId }) {
  // Ordenar: máquinas que contêm combustíveis vazios ou urgentes primeiro
  const sorted = [...machines].sort((a, b) => {
    const aUrgent = a.id === urgentMachineId ? 1 : 0;
    const bUrgent = b.id === urgentMachineId ? 1 : 0;
    return bUrgent - aUrgent;
  });

  return (
    <div>
      <div style={s.legend}>
        <div style={s.legendItem}>
          <div style={{ ...s.legendDot, background: '#22c55e' }} /> Operacional
        </div>
        <div style={s.legendItem}>
          <div style={{ ...s.legendDot, background: '#eab308' }} /> Baixo
        </div>
        <div style={s.legendItem}>
          <div style={{ ...s.legendDot, background: '#ef4444' }} /> Crítico
        </div>
      </div>

      <div style={s.machineGrid}>
        {sorted.map((machine, index) => {
          const isMachineUrgent = machine.id === urgentMachineId;

          return (
            <motion.div
              key={machine.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              style={{
                ...s.card,
                borderColor: isMachineUrgent ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.06)',
                boxShadow: isMachineUrgent ? 'inset 0 0 30px rgba(239,68,68,0.05)' : 'none',
              }}
            >
              {/* Header da Máquina */}
              <div style={s.cardHeader}>
                <div style={s.cardHeaderLeft}>
                  <div style={s.machineIconWrap}>
                    <Gauge size={20} color={isMachineUrgent ? '#ef4444' : '#14b8a6'} />
                  </div>
                  <h4 style={s.machineName}>{machine.name}</h4>
                </div>
              </div>

              {/* Mangueiras / Combustíveis */}
              <div style={s.fuelsList}>
                {machine.fuels.map((fuel) => {
                  const pct = fuel.capacity > 0 ? fuel.currentLiters / fuel.capacity : 0;
                  const color = getMachineFuelColor(pct);
                  const isFuelUrgent = isMachineUrgent && fuel.type === urgentFuelId;
                  const timeToEmpty = getTimeToEmpty(fuel);
                  const statusInfo = getMachineStatusInfo(fuel.status);

                  return (
                    <div
                      key={fuel.type}
                      style={{
                        ...s.fuelBlock,
                        background: isFuelUrgent ? 'rgba(239,68,68,0.03)' : 'rgba(255,255,255,0.02)',
                        borderColor: isFuelUrgent ? 'rgba(239,68,68,0.2)' : 'transparent',
                      }}
                    >
                      <div style={s.fuelTop}>
                        <div style={s.fuelTitleRow}>
                          <Droplets size={14} color={color} />
                          <span style={s.fuelName}>{fuel.name}</span>
                        </div>
                        <span style={{ ...s.statusBadge, background: statusInfo.bg, color: statusInfo.color }}>
                          {statusInfo.label}
                        </span>
                      </div>

                      <div style={s.clinicalBarContainer}>
                        <div style={s.clinicalBarBg}>
                          <motion.div
                            animate={{ width: `${pct * 100}%` }}
                            transition={{ duration: 0.5 }}
                            style={{ ...s.clinicalBarFill, background: color }}
                          />
                        </div>
                        <div style={s.clinicalMarks}>
                          <span />
                          <span />
                          <span />
                          <span />
                          <span />
                        </div>
                      </div>

                      <div style={s.fuelMetrics}>
                        <div style={s.metricPair}>
                          <span style={s.metricLabel}>Nível Actual</span>
                          <span style={s.metricValueMain}>{formatNumber(Math.round(fuel.currentLiters))} <span style={s.metricUnit}>L</span></span>
                        </div>
                        <div style={s.metricPair}>
                          <span style={s.metricLabel}>Consumo Médio</span>
                          <span style={s.metricValueSec}>{fuel.consumptionRate} L/h</span>
                        </div>
                        <div style={s.metricPair}>
                          <span style={s.metricLabel}>Autonomia Estimada</span>
                          <span style={{ ...s.metricValueSec, color: isFuelUrgent ? '#ef4444' : '#fff' }}>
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
  legend: {
    display: 'flex', gap: 16, marginBottom: 20, padding: '10px 16px',
    borderRadius: 12, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)'
  },
  legendItem: { display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: '#8b8b9e', fontWeight: 600, textTransform: 'uppercase' },
  legendDot: { width: 8, height: 8, borderRadius: '50%' },

  machineGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 20 },

  card: {
    padding: '24px', borderRadius: 16,
    background: 'rgba(255,255,255,0.02)', border: '1px solid',
    backdropFilter: 'blur(10px)',
  },

  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.05)' },
  cardHeaderLeft: { display: 'flex', alignItems: 'center', gap: 12 },
  machineIconWrap: { width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  machineName: { fontSize: '1.1rem', fontWeight: 700, color: '#fff' },

  fuelsList: { display: 'flex', flexDirection: 'column', gap: 16 },

  fuelBlock: {
    padding: '16px', borderRadius: 12, border: '1px solid',
    background: 'rgba(255,255,255,0.02)', transition: 'all 0.3s'
  },
  fuelTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  fuelTitleRow: { display: 'flex', alignItems: 'center', gap: 8 },
  fuelName: { fontSize: '0.85rem', fontWeight: 700, color: '#e4e4e7', textTransform: 'uppercase', letterSpacing: 0.5 },
  statusBadge: { padding: '4px 8px', borderRadius: 6, fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 },

  clinicalBarContainer: { position: 'relative', marginBottom: 20 },
  clinicalBarBg: { height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' },
  clinicalBarFill: { height: '100%', borderRadius: 5 },
  clinicalMarks: { 
    position: 'absolute', top: -4, bottom: -4, left: 0, right: 0, 
    display: 'flex', justifyContent: 'space-between', pointerEvents: 'none',
    opacity: 0.2
  },
  clinicalMarksSpan: { width: 1, background: '#fff' },

  fuelMetrics: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 },
  metricPair: { display: 'flex', flexDirection: 'column', gap: 4 },
  metricLabel: { fontSize: '0.65rem', color: '#8b8b9e', fontWeight: 600, textTransform: 'uppercase' },
  metricValueMain: { fontSize: '1.2rem', fontWeight: 800, color: '#fff', fontVariantNumeric: 'tabular-nums' },
  metricUnit: { fontSize: '0.75rem', color: '#8b8b9e', fontWeight: 600 },
  metricValueSec: { fontSize: '0.85rem', fontWeight: 600, color: '#d4d4d8', fontVariantNumeric: 'tabular-nums' },
};
