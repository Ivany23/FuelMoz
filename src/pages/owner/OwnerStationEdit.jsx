import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, Save, Edit, MapPin, Clock, Phone, Star, RefreshCw } from 'lucide-react';
import { getFuelColor, getGroupInfo, fuelPrices, formatNumber } from '../../data/mockData';

export default function OwnerStationEdit({ station, onBack, onUpdateFuel }) {
  const [fuel, setFuel] = useState({
    gasolina: station.fuel.gasolina.level,
    diesel: station.fuel.diesel.level,
    petroleo: station.fuel.petroleo.level,
  });
  const [saved, setSaved] = useState(false);
  const group = getGroupInfo(station.group);

  const adjust = (type, delta) => {
    setFuel(p => ({ ...p, [type]: Math.max(0, Math.min(100, Math.round((p[type] + delta) * 10) / 10)) }));
  };

  const handleSave = () => {
    onUpdateFuel(station.id, fuel);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const items = [
    { key: 'gasolina', name: 'Gasolina', emoji: '⛽', price: fuelPrices.gasolina },
    { key: 'diesel', name: 'Diesel', emoji: '🛢️', price: fuelPrices.diesel },
    { key: 'petroleo', name: 'Petróleo', emoji: '🔥', price: fuelPrices.petroleo },
  ];

  return (
    <div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={s.infoCard}>
        <div style={s.infoRow}>
          <div style={{ ...s.gBadge, background: `${group?.color}20`, color: group?.color }}>{group?.name}</div>
          <span style={s.ratingBadge}>⭐ {station.rating}</span>
        </div>
        <div style={s.metaGrid}>
          <span style={s.meta}><MapPin size={12} /> {station.location}</span>
          <span style={s.meta}><Clock size={12} /> {station.hours}</span>
          <span style={s.meta}><Phone size={12} /> {station.phone}</span>
          <span style={s.meta}><RefreshCw size={12} /> {station.lastUpdate}</span>
        </div>
      </motion.div>

      <div style={s.fuelGrid}>
        {items.map((f, i) => {
          const val = fuel[f.key];
          const color = getFuelColor(val);
          const liters = Math.round((val / 100) * station.fuel[f.key].capacity);
          const valor = Math.round(liters * f.price.price);

          return (
            <motion.div key={f.key} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }} style={s.fuelCard}>
              <div style={s.fuelTop}>
                <span style={{ fontSize: '1.4rem' }}>{f.emoji}</span>
                <span style={s.fuelName}>{f.name}</span>
                <span style={{ ...s.fuelPct, color }}>{Math.round(val)}%</span>
              </div>

              <div style={s.bigBar}>
                <motion.div animate={{ width: `${val}%` }} transition={{ duration: 0.3 }}
                  style={{ height: '100%', borderRadius: 6, background: `linear-gradient(90deg,${color},${color}bb)`, boxShadow: `0 0 14px ${color}30` }}
                ></motion.div>
              </div>

              <div style={s.dataRow}>
                <div style={s.dataItem}>
                  <span style={s.dataLabel}>Volume</span>
                  <span style={s.dataVal}>{formatNumber(liters)} L</span>
                </div>
                <div style={s.dataItem}>
                  <span style={s.dataLabel}>Valor</span>
                  <span style={{ ...s.dataVal, color: '#22c55e' }}>{formatNumber(valor)} MT</span>
                </div>
                <div style={s.dataItem}>
                  <span style={s.dataLabel}>Preço/L</span>
                  <span style={s.dataVal}>{f.price.price} MT</span>
                </div>
              </div>

              <div style={s.controls}>
                <button onClick={() => adjust(f.key, -10)} style={s.ctrlBtn}><Minus size={14} /></button>
                <button onClick={() => adjust(f.key, -5)} style={s.ctrlSm}>-5</button>
                <button onClick={() => adjust(f.key, -1)} style={s.ctrlSm}>-1</button>
                <div style={s.ctrlCenter}>{formatNumber(liters)} L</div>
                <button onClick={() => adjust(f.key, 1)} style={s.ctrlSm}>+1</button>
                <button onClick={() => adjust(f.key, 5)} style={s.ctrlSm}>+5</button>
                <button onClick={() => adjust(f.key, 10)} style={s.ctrlBtn}><Plus size={14} /></button>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div style={s.actions}>
        <motion.button whileTap={{ scale: 0.97 }} onClick={handleSave}
          style={{ ...s.saveBtn, background: saved ? '#22c55e' : 'linear-gradient(135deg,#14b8a6,#0d9488)' }}>
          <Save size={16} /> {saved ? 'Guardado!' : 'Guardar Alterações'}
        </motion.button>
        <button style={s.editBtn}><Edit size={16} /> Editar Dados</button>
        <button onClick={onBack} style={s.editBtn}>← Voltar</button>
      </div>
    </div>
  );
}

const s = {
  infoCard: { padding: 18, borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', marginBottom: 18 },
  infoRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  gBadge: { padding: '4px 12px', borderRadius: 8, fontSize: '0.8rem', fontWeight: 600 },
  ratingBadge: { fontSize: '0.82rem', color: '#eab308' },
  metaGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 },
  meta: { display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.78rem', color: '#8b8b9e' },
  fuelGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 14, marginBottom: 18 },
  fuelCard: { padding: 20, borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' },
  fuelTop: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 },
  fuelName: { flex: 1, fontWeight: 600, fontSize: '1rem', color: '#fff' },
  fuelPct: { fontSize: '1.6rem', fontWeight: 700 },
  bigBar: { height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.05)', marginBottom: 14, overflow: 'hidden' },
  dataRow: { display: 'flex', justifyContent: 'space-between', marginBottom: 14 },
  dataItem: { display: 'flex', flexDirection: 'column', gap: 2 },
  dataLabel: { fontSize: '0.68rem', color: '#5a5a6e' },
  dataVal: { fontSize: '0.85rem', fontWeight: 600, color: '#fff' },
  controls: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 },
  ctrlBtn: { width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
  ctrlSm: { padding: '5px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#8b8b9e', fontSize: '0.72rem', cursor: 'pointer' },
  ctrlCenter: { fontSize: '0.8rem', color: '#8b8b9e', minWidth: 70, textAlign: 'center' },
  actions: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  saveBtn: { display: 'flex', alignItems: 'center', gap: 8, padding: '11px 22px', borderRadius: 12, color: '#fff', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', border: 'none', boxShadow: '0 6px 20px rgba(20,184,166,0.2)', transition: 'all 0.3s' },
  editBtn: { display: 'flex', alignItems: 'center', gap: 8, padding: '11px 22px', borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#8b8b9e', fontWeight: 500, fontSize: '0.85rem', cursor: 'pointer' },
};
