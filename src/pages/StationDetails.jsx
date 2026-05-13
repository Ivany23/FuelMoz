import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  createStations, getStationStatus, getStatusColor, getStatusLabel,
  getFuelColor, getGroupInfo, simulateFuelChange, generateHistory, fuelPrices, formatNumber
} from '../data/mockData';
import {
  ArrowLeft, MapPin, Clock, Phone, Star, Share2,
  Navigation, Fuel, Droplets, ExternalLink, TrendingDown,
  BarChart3, RefreshCw, Copy, Check
} from 'lucide-react';

export default function StationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [station, setStation] = useState(null);
  const [history] = useState(generateHistory());
  const [copied, setCopied] = useState(false);
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    const all = createStations();
    const found = all.find(s => s.id === parseInt(id));
    if (found) setStation(found);
  }, [id]);

  useEffect(() => {
    if (!station) return;
    const timer = setInterval(() => {
      setStation(prev => ({
        ...prev,
        fuel: {
          gasolina: { ...prev.fuel.gasolina, level: simulateFuelChange(prev.fuel.gasolina.level) },
          diesel: { ...prev.fuel.diesel, level: simulateFuelChange(prev.fuel.diesel.level) },
          petroleo: { ...prev.fuel.petroleo, level: simulateFuelChange(prev.fuel.petroleo.level) },
        },
        lastUpdate: 'agora mesmo',
      }));
    }, 3000);
    return () => clearInterval(timer);
  }, [station?.id]);

  if (!station) return (
    <div style={s.page}>
      <p style={{ textAlign: 'center', color: '#8b8b9e', marginTop: 100 }}>Bomba não encontrada</p>
      <button onClick={() => navigate(-1)} style={s.backBtn}><ArrowLeft size={18} /> Voltar</button>
    </div>
  );

  const status = getStationStatus(station);
  const statusColor = getStatusColor(status);
  const group = getGroupInfo(station.group);
  const fuelItems = [
    { key: 'gasolina', name: 'Gasolina', data: station.fuel.gasolina, emoji: '⛽', price: fuelPrices.gasolina },
    { key: 'diesel', name: 'Diesel', data: station.fuel.diesel, emoji: '🛢️', price: fuelPrices.diesel },
    { key: 'petroleo', name: 'Petróleo', data: station.fuel.petroleo, emoji: '🔥', price: fuelPrices.petroleo },
  ];
  const maxHist = Math.max(...history.map(h => Math.max(h.gasolina, h.diesel, h.petroleo)), 1);

  const handleCopy = () => {
    navigator.clipboard?.writeText(`${station.name} - ${station.location}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <button onClick={() => navigate(-1)} style={s.backBtn}><ArrowLeft size={20} /></button>
        <h2 style={s.headerTitle}>Detalhes</h2>
        <div style={s.liveBadge}><RefreshCw size={10} style={{ animation: 'spin 2s linear infinite' }} /> LIVE</div>
      </div>

      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={s.heroCard}>
        <div style={s.heroTop}>
          <div style={{ ...s.groupBadge, background: `${group?.color}20`, borderColor: `${group?.color}40` }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: group?.color }}></div>
            <span style={{ color: group?.color, fontWeight: 600, fontSize: '0.85rem' }}>{group?.name}</span>
          </div>
          <div style={{ ...s.statusBadge, background: `${statusColor}15`, borderColor: `${statusColor}30`, color: statusColor }}>
            {getStatusLabel(status)}
          </div>
        </div>
        <h1 style={s.stationName}>{station.name}</h1>
        <div style={s.metaRow}>
          <span style={s.metaItem}><MapPin size={14} color="#14b8a6" /> {station.location}</span>
        </div>
        <div style={s.metaRow}>
          <span style={s.metaItem}><Clock size={14} color="#8b8b9e" /> {station.hours}</span>
          <span style={s.metaItem}><Phone size={14} color="#8b8b9e" /> {station.phone}</span>
        </div>
        <div style={s.metaRow}>
          <span style={s.metaItem}>⭐ {station.rating} ({station.reviews} avaliações)</span>
          <span style={s.metaItem}><Navigation size={12} /> {station.distance} km</span>
        </div>
        <p style={s.updateLabel}><RefreshCw size={10} /> Actualizado {station.lastUpdate}</p>
      </motion.div>

      {/* Fuel Cards */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={s.section}>
        <div style={s.sectionHead}>
          <Droplets size={18} color="#14b8a6" />
          <h3 style={s.sectionTitle}>Combustível em Tempo Real</h3>
        </div>
        {fuelItems.map((f, i) => {
          const pct = f.data.level;
          const color = getFuelColor(pct);
          const liters = Math.round((pct / 100) * f.data.capacity);
          return (
            <motion.div key={f.key} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.1 }} style={s.fuelCard}>
              <div style={s.fuelCardTop}>
                <span style={{ fontSize: '1.2rem' }}>{f.emoji}</span>
                <span style={s.fuelName}>{f.name}</span>
                <span style={{ ...s.fuelPctBig, color }}>{Math.round(pct)}%</span>
              </div>
              <div style={s.barBgLg}>
                <motion.div animate={{ width: `${pct}%` }} transition={{ duration: 0.5 }}
                  style={{ ...s.barFillLg, background: `linear-gradient(90deg,${color},${color}cc)`, boxShadow: `0 0 12px ${color}40` }}></motion.div>
              </div>
              <div style={s.fuelMeta}>
                <span style={s.fuelLiters}>{formatNumber(liters)} L disponíveis</span>
                <span style={s.fuelCapacity}>{f.price.price} {f.price.unit}</span>
              </div>
              <div style={s.fuelEstimate}>
                <TrendingDown size={12} color="#5a5a6e" />
                <span style={{ fontSize: '0.72rem', color: '#5a5a6e' }}>
                  Consumo: ~{formatNumber(station.dailyConsumption[f.key])} L/dia
                </span>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Chart */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={s.section}>
        <div style={s.sectionHead}>
          <BarChart3 size={18} color="#14b8a6" />
          <h3 style={s.sectionTitle}>Consumo Hoje</h3>
        </div>
        <div style={s.chart}>
          {history.map((h, i) => (
            <div key={i} style={s.chartCol}>
              <div style={s.barsGroup}>
                <motion.div initial={{ height: 0 }} animate={{ height: `${(h.gasolina / maxHist) * 100}%` }}
                  transition={{ delay: 0.1 + i * 0.06, duration: 0.6 }}
                  style={{ ...s.chartBar, background: '#22c55e', width: 6 }}></motion.div>
                <motion.div initial={{ height: 0 }} animate={{ height: `${(h.diesel / maxHist) * 100}%` }}
                  transition={{ delay: 0.15 + i * 0.06, duration: 0.6 }}
                  style={{ ...s.chartBar, background: '#3b82f6', width: 6 }}></motion.div>
                <motion.div initial={{ height: 0 }} animate={{ height: `${(h.petroleo / maxHist) * 100}%` }}
                  transition={{ delay: 0.2 + i * 0.06, duration: 0.6 }}
                  style={{ ...s.chartBar, background: '#eab308', width: 6 }}></motion.div>
              </div>
              <span style={s.chartLabel}>{h.time}</span>
            </div>
          ))}
        </div>
        <div style={s.chartLegend}>
          <span style={s.clItem}><span style={{ ...s.clDot, background: '#22c55e' }}></span>Gasolina</span>
          <span style={s.clItem}><span style={{ ...s.clDot, background: '#3b82f6' }}></span>Diesel</span>
          <span style={s.clItem}><span style={{ ...s.clDot, background: '#eab308' }}></span>Petróleo</span>
        </div>
      </motion.div>

      {/* Map */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={s.section}>
        <div style={s.sectionHead}>
          <MapPin size={18} color="#14b8a6" />
          <h3 style={s.sectionTitle}>Localização</h3>
        </div>
        <div style={s.miniMap}>
          <div style={s.miniMapGrid}></div>
          <div style={s.pinCenter}><Fuel size={14} color="#fff" /></div>
          <p style={s.miniMapAddr}>{station.location}, {station.city}</p>
        </div>
      </motion.div>

      {/* Actions */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} style={s.actionsRow}>
        <button style={s.actionBtn}><Navigation size={16} /><span>Rota</span></button>
        <button onClick={() => setIsFav(!isFav)} style={{ ...s.actionBtnOut, ...(isFav ? { background: 'rgba(239,68,68,0.1)', borderColor: 'rgba(239,68,68,0.2)', color: '#ef4444' } : {}) }}>
          <Star size={16} fill={isFav ? '#ef4444' : 'none'} /><span>{isFav ? 'Favoritada' : 'Favoritar'}</span>
        </button>
        <button style={s.actionBtnOut}><Share2 size={16} /><span>Partilhar</span></button>
        <button onClick={handleCopy} style={s.actionBtnOut}>
          {copied ? <Check size={16} color="#22c55e" /> : <Copy size={16} />}
          <span>{copied ? 'Copiado' : 'Copiar'}</span>
        </button>
      </motion.div>
    </div>
  );
}

const s = {
  page: { padding: 20, maxWidth: 520, margin: '0 auto', paddingBottom: 40 },
  header: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 },
  backBtn: { width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', cursor: 'pointer' },
  headerTitle: { fontSize: '1.1rem', fontWeight: 600, flex: 1 },
  liveBadge: { display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', color: '#22c55e', fontSize: '0.7rem', fontWeight: 700 },
  heroCard: { padding: 22, borderRadius: 20, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', marginBottom: 16 },
  heroTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  groupBadge: { display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 10, border: '1px solid' },
  statusBadge: { padding: '5px 12px', borderRadius: 8, fontSize: '0.78rem', fontWeight: 600, border: '1px solid' },
  stationName: { fontSize: '1.5rem', fontWeight: 700, marginBottom: 10, letterSpacing: '-0.5px' },
  metaRow: { display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 6 },
  metaItem: { display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.8rem', color: '#8b8b9e' },
  updateLabel: { fontSize: '0.72rem', color: '#14b8a6', marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 },
  section: { padding: 18, borderRadius: 20, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', marginBottom: 16 },
  sectionHead: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 },
  sectionTitle: { fontSize: '0.95rem', fontWeight: 600 },
  fuelCard: { padding: 14, borderRadius: 14, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', marginBottom: 10 },
  fuelCardTop: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 },
  fuelName: { flex: 1, fontWeight: 500, fontSize: '0.9rem' },
  fuelPctBig: { fontSize: '1.4rem', fontWeight: 700 },
  barBgLg: { height: 10, borderRadius: 6, background: 'rgba(255,255,255,0.05)', marginBottom: 8, overflow: 'hidden' },
  barFillLg: { height: '100%', borderRadius: 6 },
  fuelMeta: { display: 'flex', justifyContent: 'space-between', marginBottom: 4 },
  fuelLiters: { fontSize: '0.75rem', color: '#8b8b9e' },
  fuelCapacity: { fontSize: '0.75rem', color: '#14b8a6', fontWeight: 500 },
  fuelEstimate: { display: 'flex', alignItems: 'center', gap: 4 },
  chart: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: 100, padding: '0 4px', marginBottom: 10 },
  chartCol: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 },
  barsGroup: { display: 'flex', gap: 2, alignItems: 'flex-end', height: 80 },
  chartBar: { borderRadius: 2, minHeight: 2 },
  chartLabel: { fontSize: '0.6rem', color: '#5a5a6e' },
  chartLegend: { display: 'flex', justifyContent: 'center', gap: 14 },
  clItem: { display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', color: '#8b8b9e' },
  clDot: { width: 6, height: 6, borderRadius: '50%' },
  miniMap: { height: 120, borderRadius: 14, position: 'relative', background: 'linear-gradient(135deg,#0d1117,#111820)', border: '1px solid rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  miniMapGrid: { position: 'absolute', inset: 0, opacity: 0.05, backgroundImage: 'linear-gradient(rgba(255,255,255,0.3) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.3) 1px,transparent 1px)', backgroundSize: '30px 30px' },
  pinCenter: { width: 30, height: 30, borderRadius: '50%', background: '#14b8a6', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(20,184,166,0.4)', zIndex: 1 },
  miniMapAddr: { position: 'absolute', bottom: 8, left: 12, fontSize: '0.7rem', color: '#8b8b9e', background: 'rgba(0,0,0,0.5)', padding: '3px 8px', borderRadius: 6 },
  actionsRow: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 },
  actionBtn: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '12px 6px', borderRadius: 14, background: 'linear-gradient(135deg,#14b8a6,#0d9488)', color: '#fff', fontWeight: 600, fontSize: '0.75rem', border: 'none', cursor: 'pointer', boxShadow: '0 6px 20px rgba(20,184,166,0.25)' },
  actionBtnOut: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '12px 6px', borderRadius: 14, background: 'rgba(255,255,255,0.03)', color: '#8b8b9e', fontWeight: 500, fontSize: '0.75rem', border: '1px solid rgba(255,255,255,0.06)', cursor: 'pointer', transition: 'all 0.2s' },
};
