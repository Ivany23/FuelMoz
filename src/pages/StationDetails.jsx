import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  createStations, getStationStatus, getStatusColor, getStatusLabel,
  getFuelColor, getGroupInfo, simulateFuelChange, generateHistory, fuelPrices, formatNumber
} from '../data/mockData';
import {
  ArrowLeft, MapPin, Clock, Phone, Star, Share2,
  Navigation, Fuel, Droplets, ExternalLink, TrendingDown,
  BarChart3, RefreshCw, Copy, Check
} from 'lucide-react';

const stationIcon = (color) => L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: ${color}; width: 30px; height: 30px; border-radius: 50%; border: 4px solid white; box-shadow: 0 0 15px ${color}80; display: flex; align-items: center; justify-content: center;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22L17 22"/><path d="M4 9L17 9"/><path d="M14 22L14 9"/><path d="M9 22L9 9"/><path d="M20 22L20 7"/><path d="M15 7L20 7"/><path d="M18 7L18 2"/><path d="M12 2L18 2"/></svg></div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

function ChangeView({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 16);
  }, [center, map]);
  return null;
}

export default function StationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [station, setStation] = useState(null);
  const [history] = useState(generateHistory());
  const [copied, setCopied] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [userLoc, setUserLoc] = useState(null);

  useEffect(() => {
    const all = createStations();
    const found = all.find(s => s.id === parseInt(id));
    if (found) setStation(found);

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(p => {
        setUserLoc({ lat: p.coords.latitude, lng: p.coords.longitude });
      });
    }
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

  if (!station) return <div style={s.page}><p style={{ textAlign: 'center', color: '#8b8b9e', marginTop: 100 }}>Bomba não encontrada</p></div>;

  const status = getStationStatus(station);
  const statusColor = getStatusColor(status);
  const group = getGroupInfo(station.group);
  
  const handleRoute = () => {
    // Generic geo URI - opens the system's default map app (Apple Maps, Waze, etc)
    // without using Google Maps API.
    const url = `geo:${station.lat},${station.lng}?q=${station.lat},${station.lng}(${station.name})`;
    window.location.href = url;
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <button onClick={() => navigate(-1)} style={s.backBtn}><ArrowLeft size={20} /></button>
        <h2 style={s.headerTitle}>Detalhes da Bomba</h2>
        <div style={s.liveBadge}><RefreshCw size={10} style={{ animation: 'spin 2s linear infinite' }} /> LIVE</div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={s.heroCard}>
        <div style={s.heroTop}>
          <div style={{ ...s.groupBadge, background: `${group?.color}20`, borderColor: `${group?.color}40`, color: group?.color }}>{group?.name}</div>
          <div style={{ ...s.statusBadge, background: `${statusColor}15`, borderColor: `${statusColor}30`, color: statusColor }}>{getStatusLabel(status)}</div>
        </div>
        <h1 style={s.stationName}>{station.name}</h1>
        <div style={s.metaRow}><span style={s.metaItem}><MapPin size={14} color="#14b8a6" /> {station.location}</span></div>
        <div style={s.metaRow}><span style={s.metaItem}><Clock size={14} /> {station.hours}</span><span style={s.metaItem}>⭐ {station.rating} ({station.reviews})</span></div>
      </motion.div>

      {/* REAL MAP FOR STATION */}
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={s.mapBox}>
        <MapContainer center={[station.lat, station.lng]} zoom={16} style={{ height: '100%', width: '100%' }} zoomControl={false}>
          <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
          <ChangeView center={[station.lat, station.lng]} />
          <Marker position={[station.lat, station.lng]} icon={stationIcon(statusColor)} />
        </MapContainer>
        <div style={s.mapOverlay}>
          <p style={s.mapDist}>Bairro: {station.bairro}</p>
          <button onClick={handleRoute} style={s.mapActionBtn}><Navigation size={14} /> Abrir GPS</button>
        </div>
      </motion.div>

      <div style={s.section}>
        <div style={s.sectionHead}><Droplets size={18} color="#14b8a6" /><h3 style={s.sectionTitle}>Combustível Real</h3></div>
        {['gasolina', 'diesel', 'petroleo'].map(k => {
          const val = station.fuel[k].level;
          const color = getFuelColor(val);
          return (
            <div key={k} style={s.fuelItem}>
              <div style={s.fuelHead}><span style={s.fuelName}>{k[0].toUpperCase() + k.slice(1)}</span><span style={{ ...s.fuelPct, color }}>{Math.round(val)}%</span></div>
              <div style={s.barBg}><motion.div animate={{ width: `${val}%` }} style={{ ...s.barFill, background: color }}></motion.div></div>
              <p style={s.priceLine}>{fuelPrices[k].price} MT / Litro</p>
            </div>
          );
        })}
      </div>

      <div style={s.actionsRow}>
        <button onClick={handleRoute} style={s.mainAction}><Navigation size={18} /><span>Abrir Navegação GPS</span></button>
        <button onClick={() => setIsFav(!isFav)} style={s.secAction}><Star size={18} fill={isFav ? '#eab308' : 'none'} color={isFav ? '#eab308' : '#8b8b9e'} /></button>
        <button onClick={() => { navigator.clipboard.writeText(`${station.name} - ${station.location}`); setCopied(true); setTimeout(() => setCopied(false), 2000); }} style={s.secAction}>{copied ? <Check size={18} color="#22c55e" /> : <Share2 size={18} />}</button>
      </div>
    </div>
  );
}

const s = {
  page: { padding: 20, maxWidth: 520, margin: '0 auto', paddingBottom: 40 },
  header: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 },
  backBtn: { width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', cursor: 'pointer' },
  headerTitle: { fontSize: '1.1rem', fontWeight: 600, flex: 1 },
  liveBadge: { display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, background: 'rgba(34,197,94,0.1)', color: '#22c55e', fontSize: '0.7rem', fontWeight: 700 },
  heroCard: { padding: 22, borderRadius: 20, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', marginBottom: 16 },
  heroTop: { display: 'flex', justifyContent: 'space-between', marginBottom: 12 },
  groupBadge: { padding: '5px 12px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 600, border: '1px solid' },
  statusBadge: { padding: '5px 12px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 600, border: '1px solid' },
  stationName: { fontSize: '1.5rem', fontWeight: 700, marginBottom: 10 },
  metaRow: { display: 'flex', gap: 14, marginBottom: 6 },
  metaItem: { display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.85rem', color: '#8b8b9e' },
  mapBox: { height: 200, borderRadius: 20, position: 'relative', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', marginBottom: 16 },
  mapOverlay: { position: 'absolute', bottom: 12, left: 12, right: 12, zIndex: 1000, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.7)', padding: '8px 12px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' },
  mapDist: { color: '#fff', fontSize: '0.8rem', fontWeight: 500 },
  mapActionBtn: { display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 8, background: '#14b8a6', color: '#fff', border: 'none', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' },
  section: { padding: 20, borderRadius: 20, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', marginBottom: 16 },
  sectionHead: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 },
  sectionTitle: { fontSize: '0.95rem', fontWeight: 600 },
  fuelItem: { marginBottom: 14 },
  fuelHead: { display: 'flex', justifyContent: 'space-between', marginBottom: 6 },
  fuelName: { fontSize: '0.85rem', fontWeight: 500 },
  fuelPct: { fontSize: '1.1rem', fontWeight: 700 },
  barBg: { height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.05)', marginBottom: 6, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  priceLine: { fontSize: '0.75rem', color: '#5a5a6e' },
  actionsRow: { display: 'flex', gap: 10 },
  mainAction: { flex: 1, height: 54, borderRadius: 16, background: 'linear-gradient(135deg,#14b8a6,#0d9488)', border: 'none', color: '#fff', fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, cursor: 'pointer', boxShadow: '0 8px 20px rgba(20,184,166,0.3)' },
  secAction: { width: 54, height: 54, borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b8b9e', cursor: 'pointer' },
};
