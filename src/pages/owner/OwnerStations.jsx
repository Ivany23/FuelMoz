import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, ChevronRight, Fuel } from 'lucide-react';
import { getStationStatus, getStatusColor, getStatusLabel, getFuelColor, getGroupInfo, fuelPrices, formatNumber } from '../../data/mockData';

export default function OwnerStations({ stations, onSelectStation }) {
  return (
    <div style={s.grid}>
      {stations.map((st, i) => {
        const status = getStationStatus(st);
        const color = getStatusColor(status);
        const group = getGroupInfo(st.group);
        const valorStock = Math.round(
          (st.fuel.gasolina.level / 100) * st.fuel.gasolina.capacity * fuelPrices.gasolina.price +
          (st.fuel.diesel.level / 100) * st.fuel.diesel.capacity * fuelPrices.diesel.price +
          (st.fuel.petroleo.level / 100) * st.fuel.petroleo.capacity * fuelPrices.petroleo.price
        );

        return (
          <motion.div key={st.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }} style={s.card}>
            <div style={s.cardHead}>
              <div style={{ ...s.groupTag, background: `${group?.color}15`, borderColor: `${group?.color}30`, color: group?.color }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: group?.color }}></div>
                {group?.name}
              </div>
              <div style={{ ...s.statusTag, background: `${color}12`, color, borderColor: `${color}25` }}>
                {getStatusLabel(status)}
              </div>
            </div>

            <h3 style={s.name}>{st.name}</h3>
            <p style={s.loc}><MapPin size={12} /> {st.location}</p>

            <div style={s.valorRow}>
              <span style={s.valorLabel}>Valor em Stock</span>
              <span style={s.valorVal}>{formatNumber(valorStock)} MT</span>
            </div>

            <div style={s.bars}>
              {['gasolina', 'diesel', 'petroleo'].map(t => {
                const lvl = st.fuel[t].level;
                const liters = Math.round((lvl / 100) * st.fuel[t].capacity);
                return (
                  <div key={t} style={s.barRow}>
                    <span style={s.barLabel}>{t[0].toUpperCase() + t.slice(1)}</span>
                    <div style={s.barBg}>
                      <motion.div animate={{ width: `${lvl}%` }} transition={{ duration: 0.5 }}
                        style={{ height: '100%', borderRadius: 3, background: getFuelColor(lvl) }}></motion.div>
                    </div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 600, color: getFuelColor(lvl), width: 32, textAlign: 'right' }}>
                      {Math.round(lvl)}%
                    </span>
                  </div>
                );
              })}
            </div>

            <div style={s.footer}>
              <span style={s.updateText}>{st.lastUpdate}</span>
              <button onClick={() => onSelectStation(st)} style={s.openBtn}>
                Gerir <ChevronRight size={14} />
              </button>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

const s = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(310px,1fr))', gap: 14 },
  card: { padding: 20, borderRadius: 18, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' },
  cardHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  groupTag: { display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, fontSize: '0.73rem', fontWeight: 600, border: '1px solid' },
  statusTag: { padding: '4px 10px', borderRadius: 8, fontSize: '0.7rem', fontWeight: 600, border: '1px solid' },
  name: { fontSize: '1.05rem', fontWeight: 600, marginBottom: 3, color: '#fff' },
  loc: { fontSize: '0.78rem', color: '#5a5a6e', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 10 },
  valorRow: { display: 'flex', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 10, background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.1)', marginBottom: 12 },
  valorLabel: { fontSize: '0.75rem', color: '#8b8b9e' },
  valorVal: { fontSize: '0.85rem', fontWeight: 700, color: '#22c55e' },
  bars: { display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 14 },
  barRow: { display: 'flex', alignItems: 'center', gap: 8 },
  barLabel: { fontSize: '0.73rem', color: '#8b8b9e', width: 62 },
  barBg: { flex: 1, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' },
  footer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  updateText: { fontSize: '0.7rem', color: '#5a5a6e' },
  openBtn: {
    display: 'flex', alignItems: 'center', gap: 4, padding: '7px 14px', borderRadius: 10,
    background: 'rgba(20,184,166,0.08)', border: '1px solid rgba(20,184,166,0.15)',
    color: '#14b8a6', fontSize: '0.78rem', fontWeight: 500, cursor: 'pointer',
  },
};
