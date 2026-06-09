import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle, Polyline } from 'react-leaflet';
import L from 'leaflet';
import {
  createStations, fuelGroups, fuelPrices, notifications, provinces,
  getStationStatus, getStatusColor, getStatusLabel,
  getFuelColor, getGroupInfo, simulateFuelChange, formatNumber,
  generateTrafficAround, generateCarsAround
} from '../data/mockData';
import {
  Search, Bell, MapPin, Filter, Star, Navigation,
  Fuel, ChevronRight, X, Clock, Droplets, LogOut,
  TrendingUp, TrendingDown, Minus, ArrowUpDown,
  SlidersHorizontal, Heart, Eye, RefreshCw, LocateFixed, Target
} from 'lucide-react';

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
};

const createMarkerIcon = (color) => {
  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid rgba(255,255,255,0.4); box-shadow: 0 0 10px ${color}80; display: flex; align-items: center; justify-content: center;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22L17 22"/><path d="M4 9L17 9"/><path d="M14 22L14 9"/><path d="M9 22L9 9"/><path d="M20 22L20 7"/><path d="M15 7L20 7"/><path d="M18 7L18 2"/><path d="M12 2L18 2"/></svg></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

const userIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #3b82f6; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px #3b82f6; display: flex; align-items: center; justify-content: center;"><div style="width: 8px; height: 8px; background: white; border-radius: 50%; animation: pulse 2s infinite;"></div></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const carIcon = L.divIcon({
  className: 'car-icon',
  html: `<div style="background-color: #fff; width: 14px; height: 24px; border-radius: 4px; box-shadow: 0 0 4px rgba(0,0,0,0.5); border: 2px solid #333; display: flex; align-items: center; justify-content: center; position: relative;"><div style="position: absolute; top: 4px; width: 100%; height: 4px; background: #3b82f6;"></div></div>`,
  iconSize: [14, 24],
  iconAnchor: [7, 12],
});

function ChangeView({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
}

const filters = [
  { id: 'all', label: 'Todos' },
  { id: 'open', label: 'Abertos Agora' },
  { id: 'gasolina', label: 'Gasolina' },
  { id: 'diesel', label: 'Diesel' },
  { id: 'petroleo', label: 'Petróleo' },
  { id: 'favorites', label: 'Favoritos' },
];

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
  const [liveTime, setLiveTime] = useState(new Date());
  const [lockedRoute, setLockedRoute] = useState(null); // station object or null
  
  const [userPos, setUserPos] = useState([-25.9692, 32.5732]); // Default Maputo
  const [hasLocation, setHasLocation] = useState(false);
  const [locStatus, setLocStatus] = useState('searching'); // searching, found, denied

  const trafficLayers = React.useMemo(() => stations.map(s => generateTrafficAround(s.id, s.lat, s.lng)).flat(), [stations.length]);
  const carMarkers = React.useMemo(() => stations.map(s => generateCarsAround(s.id, s.lat, s.lng)).flat(), [stations.length]);

  useEffect(() => {
    const getPos = () => {
      if ("geolocation" in navigator) {
        setLocStatus('searching');
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setUserPos([latitude, longitude]);
            setHasLocation(true);
            setLocStatus('found');
            
            setStations(prev => prev.map(st => ({
              ...st,
              distance: calculateDistance(latitude, longitude, st.lat, st.lng)
            })));
          },
          (err) => {
            console.error("GPS Error:", err);
            setLocStatus('denied');
            setStations(prev => prev.map(st => ({
              ...st,
              distance: calculateDistance(-25.9692, 32.5732, st.lat, st.lng)
            })));
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
      } else {
        setLocStatus('denied');
      }
    };

    getPos();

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

  const handleRecenter = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setUserPos([position.coords.latitude, position.coords.longitude]);
      });
    }
  };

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

  const toggleLockRoute = (e, station) => {
    e.stopPropagation();
    setLockedRoute(prev => prev?.id === station.id ? null : station);
  };

  const handleOpenGPS = (station) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${station.lat},${station.lng}&travelmode=driving`;
    window.open(url, '_blank');
  };

  const totalWithFuel = stations.filter(s => getStationStatus(s) !== 'empty').length;
  const avgDistance = (stations.reduce((a, s) => a + s.distance, 0) / stations.length).toFixed(1);
  const unreadNotifs = notifications.filter(n => !n.read).length;

  const recommendedStation = filtered.find(s => s.isOpen && getStationStatus(s) !== 'empty');

  return (
    <div style={p.page}>
      <div style={p.topBar}>
        <div style={p.topLeft}>
          <div style={p.avatar}>{user?.avatar || 'V'}</div>
          <div>
            <p style={p.greeting}>Olá, {user?.name || 'Visitante'}</p>
            <p style={p.location}>
              <MapPin size={12} color={locStatus === 'found' ? '#22c55e' : locStatus === 'searching' ? '#eab308' : '#ef4444'} /> 
              {locStatus === 'found' ? "Localização Real" : locStatus === 'searching' ? "A procurar GPS..." : "GPS Indisponível (Maputo)"}
              <span style={{ margin: '0 4px' }}>•</span> 
              {liveTime.toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit' })}
            </p>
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
                <div style={{ ...p.notifDot, background: n.type === 'alert' ? '#ef4444' : n.type === 'success' ? '#22c55e' : '#14b8a6' }}></div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.85rem' }}>{n.text}</p>
                  <p style={{ fontSize: '0.72rem', color: '#5a5a6e' }}>{n.time}</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div style={p.statsRow}>
        <div style={p.statMini}><Fuel size={14} color="#14b8a6" /><span style={p.statVal}>{totalWithFuel}</span><span style={p.statLbl}>Com Fuel</span></div>
        <div style={p.statMini}><Navigation size={14} color="#3b82f6" /><span style={p.statVal}>{avgDistance} km</span><span style={p.statLbl}>Média</span></div>
        <div style={p.statMini}><Eye size={14} color="#8b5cf6" /><span style={p.statVal}>{stations.length}</span><span style={p.statLbl}>Bombas</span></div>
        <div style={{ ...p.statMini, position: 'relative' }}><RefreshCw size={14} color="#22c55e" style={{ animation: 'spin 2s linear infinite' }} /><span style={{ ...p.statVal, color: '#22c55e' }}>LIVE</span><span style={p.statLbl}>Tempo Real</span></div>
      </div>

      <div style={p.searchWrap}>
        <Search size={18} color="#5a5a6e" style={{ position: 'absolute', left: 16, top: 14 }} />
        <input style={p.searchInput} placeholder="Pesquisar bomba, bairro, cidade..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>


      <div style={p.filtersRow}>
        {filters.map(f => (
          <button key={f.id} onClick={() => setActiveFilter(f.id)} style={{ ...p.filterChip, background: activeFilter === f.id ? 'rgba(20,184,166,0.15)' : 'rgba(255,255,255,0.03)', borderColor: activeFilter === f.id ? 'rgba(20,184,166,0.3)' : 'rgba(255,255,255,0.06)', color: activeFilter === f.id ? '#14b8a6' : '#8b8b9e' }}>{f.label}</button>
        ))}
      </div>

      <div style={p.mapWrapper}>
        <MapContainer center={userPos} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false}>
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          />
          <ChangeView center={userPos} />
          
          <Marker position={userPos} icon={userIcon}>
            <Popup><div style={{ color: '#000' }}>Você está aqui</div></Popup>
          </Marker>

          {trafficLayers.map((t, idx) => (
            <Polyline key={`t-${idx}`} positions={t.positions} pathOptions={{ color: t.color, weight: t.weight, opacity: 0.7 }} />
          ))}

          {carMarkers.map((c, idx) => (
            <Marker key={`c-${idx}`} position={[c.lat, c.lng]} icon={carIcon} />
          ))}

          {/* Route polyline from user to locked station */}
          {lockedRoute && (
            <Polyline
              positions={[userPos, [lockedRoute.lat, lockedRoute.lng]]}
              pathOptions={{ color: '#14b8a6', weight: 3, opacity: 0.8, dashArray: '8 6' }}
            />
          )}

          {filtered.map(st => {
            const status = getStationStatus(st);
            const color = getStatusColor(status);
            const isLocked = lockedRoute?.id === st.id;
            return (
              <Marker key={st.id} position={[st.lat, st.lng]} icon={createMarkerIcon(isLocked ? '#14b8a6' : color)}>
                {isLocked && (
                  <Circle
                    center={[st.lat, st.lng]}
                    radius={120}
                    pathOptions={{ color: '#14b8a6', fillColor: '#14b8a6', fillOpacity: 0.08, weight: 2, dashArray: '5 5', opacity: 0.6 }}
                  />
                )}
                <Popup>
                  <div style={p.popup}>
                    <h4 style={p.popTitle}>{st.name}</h4>
                    <p style={p.popSub}>{getStatusLabel(status)}</p>
                    <button onClick={() => navigate(`/station/${st.id}`)} style={p.popBtn}>Ver Detalhes</button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
        
        <button onClick={handleRecenter} style={p.recenterBtn}>
          <LocateFixed size={20} />
        </button>

        <div style={p.legendBox}>
          <div style={p.legendItem}><span style={{ ...p.dot, background: '#22c55e' }}></span>Disponível</div>
          <div style={p.legendItem}><span style={{ ...p.dot, background: '#ef4444' }}></span>Sem</div>
        </div>
      </div>

      <div style={p.sectionHeader}>
        <Droplets size={18} color="#14b8a6" /><h2 style={p.sectionTitle}>Bombas mais próximas</h2><span style={p.countBadge}>{filtered.length}</span>
      </div>

      <div style={p.stationsList}>
        {recommendedStation && (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} style={p.recomBanner}>
            <div style={p.recomHead}>
              <Target size={16} color="#14b8a6" />
              <span>Bomba Recomendada</span>
              <span style={{ marginLeft: 'auto', fontSize: '0.75rem', background: '#14b8a6', color: '#fff', padding: '2px 8px', borderRadius: 10 }}>Mais Próxima</span>
            </div>
            <div style={p.recomBody} onClick={() => navigate(`/station/${recommendedStation.id}`)}>
              <div>
                <h3 style={{ margin: '0 0 4px 0', fontSize: '1rem', color: '#fff' }}>{recommendedStation.name}</h3>
                <p style={{ margin: 0, fontSize: '0.75rem', color: '#8b8b9e' }}>Apenas {recommendedStation.distance} km de distância</p>
              </div>
              <button style={p.recomBtn} onClick={(e) => { e.stopPropagation(); toggleLockRoute(e, recommendedStation); }}>
                {lockedRoute?.id === recommendedStation.id ? <><X size={14}/> Cancelar</> : <><Target size={14}/> Fixar</>}
              </button>
            </div>
          </motion.div>
        )}

        {filtered.map((st, i) => {
          const status    = getStationStatus(st);
          const statusColor = getStatusColor(status);
          const group     = getGroupInfo(st.group);
          const isLocked  = lockedRoute?.id === st.id;
          return (
            <motion.div
              key={st.id}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              style={{ ...p.stationCard, borderColor: isLocked ? 'rgba(20,184,166,0.3)' : 'rgba(255,255,255,0.05)', boxShadow: isLocked ? '0 0 0 1px rgba(20,184,166,0.15)' : 'none' }}
              onClick={() => navigate(`/station/${st.id}`)}
            >
              <div style={p.cardTop}>
                <div style={{ ...p.groupDot, background: group?.color }} />
                <div style={p.cardInfo}>
                  <h3 style={p.cardName}>{st.name}</h3>
                  <p style={p.cardGroup}>{group?.name} • ⭐ {st.rating}</p>
                </div>
                {/* Route lock button */}
                <button
                  onClick={e => toggleLockRoute(e, st)}
                  title={isLocked ? 'Cancelar rota fixada' : 'Fixar rota para esta bomba'}
                  style={{ ...p.favBtn, color: isLocked ? '#14b8a6' : '#5a5a6e' }}
                >
                  {isLocked ? <Target size={18} fill="rgba(20,184,166,0.2)" /> : <Target size={18} />}
                </button>
                <button onClick={e => toggleFav(e, st.id)} style={p.favBtn}>
                  <Heart size={16} fill={favorites.includes(st.id) ? '#ef4444' : 'none'} color={favorites.includes(st.id) ? '#ef4444' : '#5a5a6e'} />
                </button>
              </div>

              <div style={p.cardMeta}>
                <span style={p.metaItem}><Navigation size={12} /> {st.distance} km</span>
                <span style={p.metaItem}><Clock size={12} /> {st.hours}</span>
                <span style={{ ...p.statusTag, background: `${statusColor}15`, color: statusColor, borderColor: `${statusColor}30` }}>
                  {getStatusLabel(status)}
                </span>
              </div>

              <div style={p.fuelBars}>
                {[{ label: 'Gasolina', key: 'gasolina' }, { label: 'Diesel', key: 'diesel' }, { label: 'Petróleo', key: 'petroleo' }].map(f => {
                  const val = st.fuel[f.key]?.level || 0;
                  return (
                    <div key={f.label} style={p.fuelRow}>
                      <span style={p.fuelLabel}>{f.label}</span>
                      <div style={p.barBg}><motion.div animate={{ width: `${val}%` }} style={{ ...p.barFill, background: getFuelColor(val) }} /></div>
                      <span style={{ ...p.fuelPct, color: getFuelColor(val) }}>{Math.round(val)}%</span>
                    </div>
                  );
                })}
              </div>

              {/* Inline locked badge on card */}
              {isLocked && (
                <div style={p.lockedTag}>
                  <Target size={12} style={{marginRight: 6}} /> Rota Fixada · Toque para ver detalhes ou abrir GPS
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* ── Fixed Route Lock Bottom Banner ── */}
      <AnimatePresence>
        {lockedRoute && (
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 60 }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
            style={p.routeBanner}
          >
            <div style={p.routeBannerDot} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={p.routeBannerTitle}><Target size={14} style={{verticalAlign: 'middle', marginRight: 4}}/> {lockedRoute.name}</p>
              <p style={p.routeBannerSub}>{lockedRoute.distance} km · {lockedRoute.hours}</p>
            </div>
            <button onClick={() => handleOpenGPS(lockedRoute)} style={p.routeBannerGps}>
              <Navigation size={14} /> GPS
            </button>
            <button onClick={() => setLockedRoute(null)} style={p.routeBannerClose}>
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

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
  searchWrap: { position: 'relative', marginBottom: 10 },
  searchInput: { width: '100%', padding: '13px 50px 13px 44px', borderRadius: 14, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.9rem' },
  filterBtn: { position: 'absolute', right: 8, top: 7, width: 34, height: 34, borderRadius: 10, background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#14b8a6', cursor: 'pointer' },
  advancedRow: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, padding: '10px 0' },
  advCol: { display: 'flex', flexDirection: 'column', gap: 4 },
  advLabel: { fontSize: '0.72rem', color: '#5a5a6e', fontWeight: 500 },
  select: { padding: '8px 10px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.8rem' },
  filtersRow: { display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 14, marginBottom: 4 },
  filterChip: { padding: '8px 14px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 500, border: '1px solid', whiteSpace: 'nowrap', cursor: 'pointer', transition: 'all 0.2s' },
  
  mapWrapper: { height: 260, borderRadius: 20, position: 'relative', background: '#0a0a0f', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden', marginBottom: 20 },
  recenterBtn: { position: 'absolute', bottom: 12, right: 12, zIndex: 1000, width: 40, height: 40, borderRadius: 12, background: 'rgba(17,17,24,0.9)', border: '1px solid rgba(255,255,255,0.1)', color: '#14b8a6', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' },
  legendBox: { position: 'absolute', bottom: 12, left: 12, zIndex: 1000, display: 'flex', gap: 10, background: 'rgba(0,0,0,0.7)', padding: '6px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.05)' },
  legendItem: { display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', color: '#fff' },
  dot: { width: 8, height: 8, borderRadius: '50%' },
  popup: { minWidth: 120, textAlign: 'center', padding: '5px' },
  popTitle: { fontSize: '0.9rem', fontWeight: 700, margin: '0 0 4px 0', color: '#000' },
  popSub: { fontSize: '0.75rem', margin: '0 0 10px 0', color: '#666' },
  popBtn: { width: '100%', padding: '6px', borderRadius: 6, background: '#14b8a6', color: '#fff', border: 'none', fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer' },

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

  lockedTag:  { marginTop: 10, padding: '7px 12px', borderRadius: 10, background: 'rgba(20,184,166,0.08)', border: '1px solid rgba(20,184,166,0.2)', fontSize: '0.72rem', color: '#14b8a6', fontWeight: 600 },

  routeBanner:      { position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', width: 'calc(100% - 40px)', maxWidth: 480, display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderRadius: 20, background: 'rgba(10,10,18,0.95)', backdropFilter: 'blur(20px)', border: '1px solid rgba(20,184,166,0.25)', boxShadow: '0 12px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(20,184,166,0.1)', zIndex: 2000 },
  routeBannerDot:   { width: 10, height: 10, borderRadius: '50%', background: '#14b8a6', boxShadow: '0 0 8px #14b8a6', flexShrink: 0 },
  routeBannerTitle: { fontSize: '0.9rem', fontWeight: 700, color: '#e2e2f0', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  routeBannerSub:   { fontSize: '0.72rem', color: '#5a5a6e', margin: '2px 0 0 0' },
  routeBannerGps:   { display: 'flex', alignItems: 'center', gap: 5, padding: '8px 14px', borderRadius: 10, background: 'linear-gradient(135deg,#14b8a6,#0d9488)', color: '#fff', border: 'none', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', flexShrink: 0, boxShadow: '0 4px 12px rgba(20,184,166,0.35)' },
  routeBannerClose: { width: 34, height: 34, borderRadius: 10, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b8b9e', cursor: 'pointer', flexShrink: 0 },

  recomBanner: { padding: 14, borderRadius: 18, background: 'linear-gradient(to right, rgba(20,184,166,0.1), rgba(20,184,166,0.02))', border: '1px solid rgba(20,184,166,0.2)', marginBottom: 6 },
  recomHead: { display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', fontWeight: 700, color: '#14b8a6', marginBottom: 10 },
  recomBody: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  recomBtn: { display: 'flex', alignItems: 'center', gap: 6, background: '#14b8a6', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: 10, fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' },
};
