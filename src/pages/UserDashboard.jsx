import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  createStations, fuelGroups, fuelPrices, notifications, provinces,
  getStationStatus, getStatusColor, getStatusLabel,
  getFuelColor, getGroupInfo, simulateFuelChange, formatNumber
} from '../data/mockData';
import {
  Search, Bell, MapPin, Filter, Star, Navigation,
  Fuel, ChevronRight, X, Clock, Droplets, LogOut,
  TrendingUp, TrendingDown, Minus, ArrowUpDown,
  SlidersHorizontal, Heart, Eye, RefreshCw
} from 'lucide-react';

export default function UserDashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [stations, setStations] = useState(createStations());
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('distance');
  const [selectedProvince, setSelectedProvince] = useState('Todas');
  const [selectedGroup, setSelectedGroup] = useState('all');
  const [showNotif, setShowNotif] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [favorites, setFavorites] = useState([2, 8]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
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

  const filters = [
    { id: 'all', label: 'Todas' },
    { id: 'gasolina', label: '⛽ Gasolina' },
    { id: 'diesel', label: '🛢️ Diesel' },
    { id: 'petroleo', label: '🔥 Petróleo' },
    { id: 'open', label: '🟢 Aberta' },
    { id: 'favorites', label: '⭐ Favoritas' },
  ];

  const filtered = stations
    .filter(st => {
      const q = search.toLowerCase();
      const matchSearch = !q || st.name.toLowerCase().includes(q) ||
        st.bairro.toLowerCase().includes(q) || st.city.toLowerCase().includes(q) ||
        st.province.toLowerCase().includes(q);
      if (!matchSearch) return false;
      if (activeFilter === 'open') return st.isOpen;
      if (activeFilter === 'gasolina') return st.fuel.gasolina.level > 0;
      if (activeFilter === 'diesel') return st.fuel.diesel.level > 0;
      if (activeFilter === 'petroleo') return st.fuel.petroleo.level > 0;
      if (activeFilter === 'favorites') return favorites.includes(st.id);
      if (selectedProvince !== 'Todas' && st.province !== selectedProvince) return false;
      if (selectedGroup !== 'all' && st.group !== selectedGroup) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'distance') return a.distance - b.distance;
      if (sortBy === 'fuel') {
        const avgA = (a.fuel.gasolina.level + a.fuel.diesel.level) / 2;
        const avgB = (b.fuel.gasolina.level + b.fuel.diesel.level) / 2;
        return avgB - avgA;
      }
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0;
    });

  const toggleFav = (e, id) => {
    e.stopPropagation();
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };

  const openStation = (st) => {
    setRecentlyViewed(prev => [st.id, ...prev.filter(i => i !== st.id)].slice(0, 5));
    navigate(`/station/${st.id}`);
  };

  const totalWithFuel = stations.filter(s => getStationStatus(s) !== 'empty').length;
  const avgDistance = (stations.reduce((a, s) => a + s.distance, 0) / stations.length).toFixed(1);
  const unreadNotifs = notifications.filter(n => !n.read).length;

  const TrendIcon = ({ trend }) => {
    if (trend === 'up') return <TrendingUp size={12} color="#22c55e" />;
    if (trend === 'down') return <TrendingDown size={12} color="#ef4444" />;
    return <Minus size={12} color="#8b8b9e" />;
  };

  return (
    <div style={p.page}>
      <div style={p.topBar}>
        <div style={p.topLeft}>
          <div style={p.avatar}>{user?.avatar || 'V'}</div>
          <div>
            <p style={p.greeting}>Olá, {user?.name || 'Visitante'}</p>
            <p style={p.location}><MapPin size={12} /> Maputo • {liveTime.toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
        </div>
        <div style={p.topRight}>
          <button style={p.iconBtn} onClick={() => setShowNotif(!showNotif)}>
            <Bell size={20} color="#8b8b9e" />
            {unreadNotifs > 0 && <span style={p.badge}>{unreadNotifs}</span>}
          </button>
          <button style={p.iconBtn} onClick={onLogout}><LogOut size={20} color="#8b8b9e" /></button>
        </div>
      </div>

      <AnimatePresence>
        {showNotif && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} style={p.notifPanel}>
            <div style={p.notifHeader}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Notificações</h3>
              <button onClick={() => setShowNotif(false)} style={p.closeBtn}><X size={16} /></button>
            </div>
            {notifications.map(n => (
              <div key={n.id} style={{ ...p.notifItem, opacity: n.read ? 0.5 : 1 }}>
                <div style={{
                  ...p.notifDot,
                  background: n.type === 'alert' ? '#ef4444' : n.type === 'success' ? '#22c55e' : '#14b8a6'
                }}></div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.85rem' }}>{n.text}</p>
                  <p style={{ fontSize: '0.72rem', color: '#5a5a6e' }}>{n.time}</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Stats */}
      <div style={p.statsRow}>
        <div style={p.statMini}>
          <Fuel size={14} color="#14b8a6" />
          <span style={p.statVal}>{totalWithFuel}</span>
          <span style={p.statLbl}>Com Fuel</span>
        </div>
        <div style={p.statMini}>
          <Navigation size={14} color="#3b82f6" />
          <span style={p.statVal}>{avgDistance} km</span>
          <span style={p.statLbl}>Média</span>
        </div>
        <div style={p.statMini}>
          <Eye size={14} color="#8b5cf6" />
          <span style={p.statVal}>{stations.length}</span>
          <span style={p.statLbl}>Bombas</span>
        </div>
        <div style={{ ...p.statMini, position: 'relative' }}>
          <RefreshCw size={14} color="#22c55e" style={{ animation: 'spin 2s linear infinite' }} />
          <span style={{ ...p.statVal, color: '#22c55e' }}>LIVE</span>
          <span style={p.statLbl}>Tempo Real</span>
        </div>
      </div>

      {/* Fuel Prices */}
      <div style={p.pricesRow}>
        {Object.entries(fuelPrices).map(([key, val]) => (
          <div key={key} style={p.priceCard}>
            <p style={p.priceLabel}>{key[0].toUpperCase() + key.slice(1)}</p>
            <p style={p.priceVal}>{val.price} <span style={p.priceUnit}>{val.unit}</span></p>
            <div style={p.priceTrend}>
              <TrendIcon trend={val.trend} />
              <span style={{ fontSize: '0.7rem', color: val.trend === 'up' ? '#22c55e' : val.trend === 'down' ? '#ef4444' : '#8b8b9e' }}>{val.change}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={p.searchWrap}>
        <Search size={18} color="#5a5a6e" style={{ position: 'absolute', left: 16, top: 14 }} />
        <input style={p.searchInput} placeholder="Pesquisar bomba, bairro, cidade..." value={search} onChange={e => setSearch(e.target.value)} />
        <button style={p.filterBtn} onClick={() => setShowAdvanced(!showAdvanced)}>
          <SlidersHorizontal size={16} />
        </button>
      </div>

      {/* Advanced Filters */}
      <AnimatePresence>
        {showAdvanced && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden', marginBottom: 10 }}>
            <div style={p.advancedRow}>
              <div style={p.advCol}>
                <label style={p.advLabel}>Província</label>
                <select value={selectedProvince} onChange={e => setSelectedProvince(e.target.value)} style={p.select}>
                  {provinces.map(pr => <option key={pr} value={pr}>{pr}</option>)}
                </select>
              </div>
              <div style={p.advCol}>
                <label style={p.advLabel}>Grupo</label>
                <select value={selectedGroup} onChange={e => setSelectedGroup(e.target.value)} style={p.select}>
                  <option value="all">Todos</option>
                  {fuelGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>
              <div style={p.advCol}>
                <label style={p.advLabel}>Ordenar</label>
                <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={p.select}>
                  <option value="distance">Distância</option>
                  <option value="fuel">Mais Combustível</option>
                  <option value="rating">Avaliação</option>
                  <option value="name">Nome</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter Chips */}
      <div style={p.filtersRow}>
        {filters.map(f => (
          <button key={f.id} onClick={() => setActiveFilter(f.id)} style={{
            ...p.filterChip,
            background: activeFilter === f.id ? 'rgba(20,184,166,0.15)' : 'rgba(255,255,255,0.03)',
            borderColor: activeFilter === f.id ? 'rgba(20,184,166,0.3)' : 'rgba(255,255,255,0.06)',
            color: activeFilter === f.id ? '#14b8a6' : '#8b8b9e',
          }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Map */}
      <div style={p.mapBg}>
        <div style={p.mapGrid}></div>
        {filtered.map(st => {
          const status = getStationStatus(st);
          const color = getStatusColor(status);
          return (
            <motion.div key={st.id} whileHover={{ scale: 1.4, zIndex: 10 }} onClick={() => openStation(st)}
              style={{
                ...p.mapMarker,
                left: `${15 + ((st.lng - 32.44) / 0.2) * 70}%`,
                top: `${10 + ((st.lat + 25.87) / 0.12) * 70}%`,
                background: color, boxShadow: `0 0 12px ${color}60`, cursor: 'pointer',
              }} title={st.name}>
              <Fuel size={10} color="#fff" />
            </motion.div>
          );
        })}
        <div style={p.mapLabel}><MapPin size={14} color="#14b8a6" /><span>Sua localização</span></div>
        <div style={p.legendBox}>
          <div style={p.legendItem}><span style={{ ...p.dot, background: '#22c55e' }}></span>Disponível</div>
          <div style={p.legendItem}><span style={{ ...p.dot, background: '#eab308' }}></span>Pouco</div>
          <div style={p.legendItem}><span style={{ ...p.dot, background: '#ef4444' }}></span>Sem</div>
        </div>
      </div>

      {/* Section Header */}
      <div style={p.sectionHeader}>
        <Droplets size={18} color="#14b8a6" />
        <h2 style={p.sectionTitle}>Bombas perto de si</h2>
        <span style={p.countBadge}>{filtered.length}</span>
      </div>

      {/* Stations */}
      <div style={p.stationsList}>
        {filtered.map((st, i) => {
          const status = getStationStatus(st);
          const statusColor = getStatusColor(status);
          const group = getGroupInfo(st.group);
          return (
            <motion.div key={st.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }} style={p.stationCard} onClick={() => openStation(st)}>
              <div style={p.cardTop}>
                <div style={{ ...p.groupDot, background: group?.color }}></div>
                <div style={p.cardInfo}>
                  <h3 style={p.cardName}>{st.name}</h3>
                  <p style={p.cardGroup}>{group?.name} • ⭐ {st.rating}</p>
                </div>
                <button onClick={e => toggleFav(e, st.id)} style={p.favBtn}>
                  <Heart size={16} fill={favorites.includes(st.id) ? '#ef4444' : 'none'}
                    color={favorites.includes(st.id) ? '#ef4444' : '#5a5a6e'} />
                </button>
              </div>
              <div style={p.cardMeta}>
                <span style={p.metaItem}><MapPin size={12} /> {st.distance} km</span>
                <span style={p.metaItem}><Clock size={12} /> {st.hours}</span>
                <span style={{ ...p.statusTag, background: `${statusColor}15`, color: statusColor, borderColor: `${statusColor}30` }}>
                  {getStatusLabel(status)}
                </span>
              </div>
              <div style={p.fuelBars}>
                {[
                  { name: 'Gasolina', val: st.fuel.gasolina.level },
                  { name: 'Diesel', val: st.fuel.diesel.level },
                  { name: 'Petróleo', val: st.fuel.petroleo.level },
                ].map(f => (
                  <div key={f.name} style={p.fuelRow}>
                    <span style={p.fuelLabel}>{f.name}</span>
                    <div style={p.barBg}>
                      <motion.div animate={{ width: `${f.val}%` }} transition={{ duration: 0.5 }}
                        style={{ ...p.barFill, background: getFuelColor(f.val) }}></motion.div>
                    </div>
                    <span style={{ ...p.fuelPct, color: getFuelColor(f.val) }}>{Math.round(f.val)}%</span>
                  </div>
                ))}
              </div>
              <div style={p.cardFooter}>
                <span style={p.updateTime}><RefreshCw size={10} /> {st.lastUpdate}</span>
                <ChevronRight size={16} color="#5a5a6e" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

const spinStyle = document.createElement('style');
spinStyle.textContent = `@keyframes spin{to{transform:rotate(360deg)}}`;
if (!document.querySelector('[data-spin]')) { spinStyle.setAttribute('data-spin','1'); document.head.appendChild(spinStyle); }

const p = {
  page: { padding: '20px', maxWidth: '520px', margin: '0 auto', paddingBottom: 40 },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  topLeft: { display: 'flex', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 14, background: 'linear-gradient(135deg,#14b8a6,#3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1rem' },
  greeting: { fontWeight: 600, fontSize: '1rem' },
  location: { color: '#5a5a6e', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 },
  topRight: { display: 'flex', gap: 8 },
  iconBtn: { width: 42, height: 42, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', cursor: 'pointer' },
  badge: { position: 'absolute', top: -2, right: -2, width: 16, height: 16, borderRadius: '50%', background: '#ef4444', fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#fff' },
  notifPanel: { position: 'fixed', top: 70, right: 20, width: 320, maxHeight: 400, background: 'rgba(17,17,24,0.95)', backdropFilter: 'blur(20px)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', padding: 16, zIndex: 999, overflowY: 'auto', boxShadow: '0 16px 48px rgba(0,0,0,0.5)' },
  notifHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  closeBtn: { background: 'none', border: 'none', color: '#8b8b9e', cursor: 'pointer' },
  notifItem: { display: 'flex', gap: 10, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' },
  notifDot: { width: 8, height: 8, borderRadius: '50%', marginTop: 5, flexShrink: 0 },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginBottom: 14 },
  statMini: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '10px 4px', borderRadius: 12, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' },
  statVal: { fontSize: '0.9rem', fontWeight: 700 },
  statLbl: { fontSize: '0.65rem', color: '#5a5a6e' },
  pricesRow: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 14 },
  priceCard: { padding: '10px 12px', borderRadius: 12, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' },
  priceLabel: { fontSize: '0.72rem', color: '#8b8b9e', marginBottom: 2 },
  priceVal: { fontSize: '1rem', fontWeight: 700 },
  priceUnit: { fontSize: '0.65rem', color: '#5a5a6e', fontWeight: 400 },
  priceTrend: { display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 },
  searchWrap: { position: 'relative', marginBottom: 10 },
  searchInput: { width: '100%', padding: '13px 50px 13px 44px', borderRadius: 14, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.9rem' },
  filterBtn: { position: 'absolute', right: 8, top: 7, width: 34, height: 34, borderRadius: 10, background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#14b8a6', cursor: 'pointer' },
  advancedRow: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, padding: '10px 0' },
  advCol: { display: 'flex', flexDirection: 'column', gap: 4 },
  advLabel: { fontSize: '0.72rem', color: '#5a5a6e', fontWeight: 500 },
  select: { padding: '8px 10px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.8rem' },
  filtersRow: { display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 14, marginBottom: 4 },
  filterChip: { padding: '8px 14px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 500, border: '1px solid', whiteSpace: 'nowrap', cursor: 'pointer', transition: 'all 0.2s' },
  mapBg: { height: 220, borderRadius: 20, position: 'relative', background: 'linear-gradient(135deg,#0d1117,#111820,#0a1628)', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden', marginBottom: 20 },
  mapGrid: { position: 'absolute', inset: 0, opacity: 0.05, backgroundImage: 'linear-gradient(rgba(255,255,255,0.3) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.3) 1px,transparent 1px)', backgroundSize: '40px 40px' },
  mapMarker: { position: 'absolute', width: 22, height: 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.2s' },
  mapLabel: { position: 'absolute', bottom: 12, left: 14, display: 'flex', alignItems: 'center', gap: 6, color: '#14b8a6', fontSize: '0.75rem', background: 'rgba(0,0,0,0.5)', padding: '4px 10px', borderRadius: 8 },
  legendBox: { position: 'absolute', bottom: 12, right: 14, display: 'flex', gap: 10, background: 'rgba(0,0,0,0.5)', padding: '4px 10px', borderRadius: 8 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', color: '#8b8b9e' },
  dot: { width: 8, height: 8, borderRadius: '50%' },
  sectionHeader: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 },
  sectionTitle: { fontSize: '1rem', fontWeight: 600, flex: 1 },
  countBadge: { padding: '2px 10px', borderRadius: 10, background: 'rgba(20,184,166,0.1)', color: '#14b8a6', fontSize: '0.75rem', fontWeight: 600 },
  stationsList: { display: 'flex', flexDirection: 'column', gap: 12 },
  stationCard: { padding: 16, borderRadius: 18, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer', transition: 'all 0.25s' },
  cardTop: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 },
  groupDot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: '0.95rem', fontWeight: 600 },
  cardGroup: { fontSize: '0.75rem', color: '#5a5a6e' },
  favBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: 4 },
  cardMeta: { display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 },
  metaItem: { display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: '#8b8b9e' },
  statusTag: { padding: '3px 10px', borderRadius: 8, fontSize: '0.7rem', fontWeight: 600, border: '1px solid', marginLeft: 'auto' },
  fuelBars: { display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 },
  fuelRow: { display: 'flex', alignItems: 'center', gap: 8 },
  fuelLabel: { fontSize: '0.72rem', color: '#8b8b9e', width: 58 },
  barBg: { flex: 1, height: 6, borderRadius: 4, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  fuelPct: { fontSize: '0.72rem', fontWeight: 600, width: 34, textAlign: 'right' },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  updateTime: { fontSize: '0.7rem', color: '#5a5a6e', display: 'flex', alignItems: 'center', gap: 4 },
};
