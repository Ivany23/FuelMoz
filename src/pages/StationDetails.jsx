import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import {
  createStations, getStationStatus, getStatusColor, getStatusLabel,
  getFuelColor, getGroupInfo, simulateFuelChange, fuelPrices,
  generateTrafficAround, generateCarsAround
} from '../data/mockData';
import {
  ArrowLeft, MapPin, Clock, Phone, Star, Share2,
  Navigation, Fuel, Droplets, RefreshCw, Check, Wind, Car,
  CreditCard, ShoppingBag, Utensils, Zap, Target, X
} from 'lucide-react';

const stationIcon = (color) => L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color:${color};width:30px;height:30px;border-radius:50%;border:4px solid white;box-shadow:0 0 15px ${color}80;display:flex;align-items:center;justify-content:center;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><path d="M3 22L17 22"/><path d="M4 9L17 9"/><path d="M14 22L14 9"/><path d="M9 22L9 9"/><path d="M20 22L20 7"/><path d="M15 7L20 7"/><path d="M18 7L18 2"/><path d="M12 2L18 2"/></svg></div>`,
  iconSize: [30, 30], iconAnchor: [15, 15],
});

const carIcon = L.divIcon({
  className: 'car-icon',
  html: `<div style="background-color: #fff; width: 14px; height: 24px; border-radius: 4px; box-shadow: 0 0 4px rgba(0,0,0,0.5); border: 2px solid #333; display: flex; align-items: center; justify-content: center; position: relative;"><div style="position: absolute; top: 4px; width: 100%; height: 4px; background: #3b82f6;"></div></div>`,
  iconSize: [14, 24],
  iconAnchor: [7, 12],
});

function ChangeView({ center }) {
  const map = useMap();
  useEffect(() => { map.setView(center, 16); }, [center, map]);
  return null;
}

const SERVICE_CFG = [
  { key: 'ar',          label: 'Ar / Pneu',    icon: Wind,       color: '#3b82f6' },
  { key: 'carWash',     label: 'Car Wash',      icon: Car,        color: '#8b5cf6' },
  { key: 'atm',         label: 'ATM',           icon: CreditCard, color: '#14b8a6' },
  { key: 'wc',          label: 'WC',            icon: Droplets,   color: '#22c55e' },
  { key: 'loja',        label: 'Loja',          icon: ShoppingBag,color: '#f59e0b' },
  { key: 'restaurante', label: 'Restaurante',   icon: Utensils,   color: '#ef4444' },
];

function checkOpenNow(station) {
  if (station.openTime === 0 && station.closeTime === 24) return true;
  if (station.openTime == null) return station.isOpen;
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  return h >= station.openTime && h < station.closeTime;
}

const FUEL_LABELS = { gasolina: 'Gasolina', diesel: 'Diesel', petroleo: 'Petróleo' };

export default function StationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [station, setStation] = useState(null);
  const [copied, setCopied] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [routeLocked, setRouteLocked] = useState(false);
  const [liveTime, setLiveTime] = useState(new Date());

  useEffect(() => {
    const found = createStations().find(s => s.id === parseInt(id));
    if (found) setStation(found);
  }, [id]);

  useEffect(() => {
    if (!station) return;
    const t = setInterval(() => {
      setStation(prev => ({
        ...prev,
        fuel: {
          gasolina: { ...prev.fuel.gasolina, level: simulateFuelChange(prev.fuel.gasolina.level) },
          diesel:   { ...prev.fuel.diesel,   level: simulateFuelChange(prev.fuel.diesel.level)   },
          petroleo: { ...prev.fuel.petroleo, level: simulateFuelChange(prev.fuel.petroleo.level) },
        },
        lastUpdate: 'agora mesmo',
      }));
      setLiveTime(new Date());
    }, 3000);
    return () => clearInterval(t);
  }, [station?.id]);

  const trafficLayers = React.useMemo(() => {
    if (!station) return [];
    return generateTrafficAround(station.id, station.lat, station.lng);
  }, [station?.id, station?.lat, station?.lng]);

  const carMarkers = React.useMemo(() => {
    if (!station) return [];
    return generateCarsAround(station.id, station.lat, station.lng);
  }, [station?.id, station?.lat, station?.lng]);

  if (!station) return (
    <div style={s.page}>
      <p style={{ textAlign: 'center', color: '#8b8b9e', marginTop: 100 }}>Bomba não encontrada</p>
    </div>
  );

  const status      = getStationStatus(station);
  const statusColor = getStatusColor(status);
  const group       = getGroupInfo(station.group);
  const open        = checkOpenNow(station);
  const timeStr     = liveTime.toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit' });

  const handleGPS = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${station.lat},${station.lng}&travelmode=driving`;
    window.open(url, '_blank');
  };

  return (
    <div style={s.page}>

      <div style={s.header}>
        <button onClick={() => navigate(-1)} style={s.backBtn}><ArrowLeft size={20} /></button>
        <h2 style={s.headerTitle}>Detalhes da Bomba</h2>
        <div style={s.liveBadge}>
          <RefreshCw size={10} style={{ animation: 'spin 2s linear infinite' }} /> LIVE
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={s.heroCard}>
        <div style={s.heroTop}>
          <div style={{ ...s.groupBadge, background: `${group?.color}20`, borderColor: `${group?.color}40`, color: group?.color }}>
            {group?.name}
          </div>
          <div style={{ ...s.openBadge, background: open ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.1)', borderColor: open ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.28)', color: open ? '#22c55e' : '#ef4444' }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'currentColor', display: 'inline-block', marginRight: 6, boxShadow: open ? '0 0 6px #22c55e' : 'none' }} />
            {open ? 'Aberto' : 'Fechado'} · {timeStr}
          </div>
        </div>
        <h1 style={s.stationName}>{station.name}</h1>
        <div style={s.metaRow}>
          <span style={s.metaItem}><MapPin size={14} color="#14b8a6" /> {station.location}</span>
        </div>
        <div style={s.metaRow}>
          <span style={s.metaItem}><Clock size={14} /> {station.hours}</span>
          <span style={s.metaItem}>⭐ {station.rating} ({station.reviews})</span>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }} style={s.servicesSection}>
        <div style={s.sectionHead}>
          <Zap size={16} color="#f59e0b" />
          <span style={s.sectionTitle}>Serviços Disponíveis</span>
        </div>
        <div style={s.servicesGrid}>
          {SERVICE_CFG.map(({ key, label, icon: Icon, color }) => {
            const avail = station.services?.[key] === true;
            return (
              <motion.div key={key} whileHover={{ scale: 1.04 }} style={{ ...s.serviceChip, background: avail ? `${color}10` : 'rgba(255,255,255,0.015)', borderColor: avail ? `${color}28` : 'rgba(255,255,255,0.04)', opacity: avail ? 1 : 0.38 }}>
                <div style={{ ...s.svcIconWrap, background: avail ? `${color}18` : 'rgba(255,255,255,0.04)' }}>
                  <Icon size={18} color={avail ? color : '#4a4a5e'} />
                </div>
                <span style={{ ...s.svcLabel, color: avail ? '#d4d4f0' : '#4a4a5e' }}>{label}</span>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: avail ? color : '#4a4a5e' }}>
                  {avail ? '✓ Sim' : '✗ Não'}
                </span>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.09 }} style={s.mapBox}>
        <MapContainer center={[station.lat, station.lng]} zoom={16} style={{ height: '100%', width: '100%' }} zoomControl={false}>
          <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
          <ChangeView center={[station.lat, station.lng]} />
          
          {trafficLayers.map((t, idx) => (
            <Polyline key={`t-${idx}`} positions={t.positions} pathOptions={{ color: t.color, weight: t.weight, opacity: 0.7 }} />
          ))}

          {carMarkers.map((c, idx) => (
            <Marker key={`c-${idx}`} position={[c.lat, c.lng]} icon={carIcon} />
          ))}

          <Marker position={[station.lat, station.lng]} icon={stationIcon(statusColor)} />
        </MapContainer>
        <div style={s.mapOverlay}>
          <p style={s.mapDist}>{station.bairro} · {station.distance} km</p>
          <button onClick={handleGPS} style={s.mapGpsBtn}><Navigation size={13} /> GPS</button>
        </div>
        {routeLocked && (
          <div style={s.routeLockedBanner}>
            <Target size={14} style={{ marginRight: 4 }}/>
            <span>Rota fixada · {station.name}</span>
          </div>
        )}
      </motion.div>

      <div style={s.section}>
        <div style={s.sectionHead}>
          <Droplets size={16} color="#14b8a6" />
          <span style={s.sectionTitle}>Combustível em Tempo Real</span>
        </div>
        {['gasolina', 'diesel', 'petroleo'].map(k => {
          const val   = station.fuel[k].level;
          const color = getFuelColor(val);
          const price = fuelPrices[k]?.price;
          return (
            <div key={k} style={s.fuelItem}>
              <div style={s.fuelHead}>
                <span style={s.fuelName}>{FUEL_LABELS[k]}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: '0.75rem', color: '#5a5a6e' }}>{price} MT/L</span>
                  <span style={{ ...s.fuelPct, color }}>{Math.round(val)}%</span>
                </div>
              </div>
              <div style={s.barBg}>
                <motion.div animate={{ width: `${val}%` }} transition={{ duration: 0.8 }} style={{ ...s.barFill, background: color }} />
              </div>
            </div>
          );
        })}
      </div>

      <div style={s.infoRow}>
        <div style={s.infoChip}><Phone size={14} color="#14b8a6" /><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{station.phone}</span></div>
        <div style={s.infoChip}><Star size={14} color="#eab308" /><span>{station.rating} · {station.reviews} av.</span></div>
      </div>

      <div style={s.actionsRow}>
        <button onClick={handleGPS} style={s.mainAction}>
          <Navigation size={18} /><span>Abrir Navegação GPS</span>
        </button>
        <button
          onClick={() => setRouteLocked(r => !r)}
          title={routeLocked ? 'Cancelar rota fixada' : 'Fixar rota para esta bomba'}
          style={{ ...s.lockBtn, background: routeLocked ? 'rgba(239,68,68,0.12)' : 'rgba(20,184,166,0.08)', borderColor: routeLocked ? 'rgba(239,68,68,0.3)' : 'rgba(20,184,166,0.2)', color: routeLocked ? '#ef4444' : '#14b8a6' }}
        >
          {routeLocked ? <X size={24} /> : <Target size={24} />}
        </button>
        <button onClick={() => setIsFav(!isFav)} style={s.secAction}>
          <Star size={18} fill={isFav ? '#eab308' : 'none'} color={isFav ? '#eab308' : '#8b8b9e'} />
        </button>
        <button onClick={() => { navigator.clipboard.writeText(`${station.name} - ${station.location}`); setCopied(true); setTimeout(() => setCopied(false), 2000); }} style={s.secAction}>
          {copied ? <Check size={18} color="#22c55e" /> : <Share2 size={18} />}
        </button>
      </div>

      {routeLocked && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={s.routeLockBar}>
          <div style={s.routeLockDot} />
          <div style={{ flex: 1 }}>
            <p style={s.routeLockTitle}><Target size={14} style={{verticalAlign: 'middle', marginRight: 4}}/> Rota Fixada — {station.name}</p>
            <p style={s.routeLockSub}>{station.location} · {station.distance} km de distância estimada</p>
          </div>
          <button onClick={handleGPS} style={s.routeGoBtn}>
            <Navigation size={13} /> Ir Agora
          </button>
        </motion.div>
      )}

    </div>
  );
}

const s = {
  page:         { padding: 20, maxWidth: 520, margin: '0 auto', paddingBottom: 52 },
  header:       { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 },
  backBtn:      { width: 42, height: 42, borderRadius: 13, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', cursor: 'pointer' },
  headerTitle:  { fontSize: '1.1rem', fontWeight: 600, flex: 1 },
  liveBadge:    { display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, background: 'rgba(34,197,94,0.1)', color: '#22c55e', fontSize: '0.7rem', fontWeight: 700 },

  heroCard:     { padding: 22, borderRadius: 20, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', marginBottom: 14 },
  heroTop:      { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 },
  groupBadge:   { padding: '5px 12px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 600, border: '1px solid' },
  openBadge:    { display: 'flex', alignItems: 'center', padding: '6px 14px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700, border: '1px solid', letterSpacing: '0.2px' },
  stationName:  { fontSize: '1.55rem', fontWeight: 800, marginBottom: 10, letterSpacing: '-0.5px' },
  metaRow:      { display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 6 },
  metaItem:     { display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.83rem', color: '#8b8b9e' },

  servicesSection: { padding: '18px 20px', borderRadius: 20, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', marginBottom: 14 },
  sectionHead:  { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 },
  sectionTitle: { fontSize: '0.92rem', fontWeight: 600, color: '#e2e2f0' },
  servicesGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 },
  serviceChip:  { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '14px 6px', borderRadius: 16, border: '1px solid', transition: 'all 0.2s', cursor: 'default' },
  svcIconWrap:  { width: 40, height: 40, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  svcLabel:     { fontSize: '0.7rem', fontWeight: 600, textAlign: 'center' },

  mapBox:       { height: 210, borderRadius: 20, position: 'relative', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', marginBottom: 14 },
  mapOverlay:   { position: 'absolute', bottom: 12, left: 12, right: 12, zIndex: 1000, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.72)', padding: '8px 14px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' },
  mapDist:      { color: '#fff', fontSize: '0.8rem', fontWeight: 500 },
  mapGpsBtn:    { display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 8, background: '#14b8a6', color: '#fff', border: 'none', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' },
  routeLockedBanner: { position: 'absolute', top: 10, left: 10, right: 10, zIndex: 1001, display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 10, background: 'rgba(20,184,166,0.88)', backdropFilter: 'blur(6px)', color: '#fff', fontSize: '0.78rem', fontWeight: 700 },

  section:      { padding: '18px 20px', borderRadius: 20, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', marginBottom: 12 },
  fuelItem:     { marginBottom: 14 },
  fuelHead:     { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 },
  fuelName:     { fontSize: '0.85rem', fontWeight: 500, color: '#c8c8e0' },
  fuelPct:      { fontSize: '1.05rem', fontWeight: 700 },
  barBg:        { height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' },
  barFill:      { height: '100%', borderRadius: 4 },

  infoRow:      { display: 'flex', gap: 10, marginBottom: 12 },
  infoChip:     { display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 13, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', fontSize: '0.8rem', color: '#8b8b9e', flex: 1, overflow: 'hidden' },

  actionsRow:   { display: 'flex', gap: 10, marginBottom: 12 },
  mainAction:   { flex: 1, height: 52, borderRadius: 16, background: 'linear-gradient(135deg,#14b8a6,#0d9488)', border: 'none', color: '#fff', fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, cursor: 'pointer', boxShadow: '0 8px 22px rgba(20,184,166,0.28)' },
  lockBtn:      { width: 52, height: 52, borderRadius: 16, border: '1px solid', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.25s', background: 'transparent' },
  secAction:    { width: 52, height: 52, borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b8b9e', cursor: 'pointer' },

  routeLockBar:  { display: 'flex', alignItems: 'center', gap: 12, padding: '16px 18px', borderRadius: 18, background: 'rgba(20,184,166,0.07)', border: '1px solid rgba(20,184,166,0.2)' },
  routeLockDot:  { width: 10, height: 10, borderRadius: '50%', background: '#14b8a6', boxShadow: '0 0 8px #14b8a6', flexShrink: 0 },
  routeLockTitle:{ fontSize: '0.88rem', fontWeight: 700, color: '#e2e2f0', margin: 0 },
  routeLockSub:  { fontSize: '0.72rem', color: '#5a5a6e', margin: '2px 0 0 0' },
  routeGoBtn:    { display: 'flex', alignItems: 'center', gap: 5, padding: '9px 16px', borderRadius: 11, background: 'linear-gradient(135deg,#14b8a6,#0d9488)', color: '#fff', border: 'none', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(20,184,166,0.3)' },
};
