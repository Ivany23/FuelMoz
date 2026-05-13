export const users = [
  { id: 1, name: 'Administrador FuelMoz', email: 'admin@fuelmoz.co.mz', password: 'admin123', role: 'admin', avatar: 'A' },
  { id: 2, name: 'Carlos Mondlane', email: 'dono@fuelmoz.co.mz', password: 'dono123', role: 'owner', avatar: 'C' },
  { id: 3, name: 'Maria Silva', email: 'user@fuelmoz.co.mz', password: 'user123', role: 'user', avatar: 'M' },
];

export const fuelGroups = [
  { id: 'petromoc', name: 'Petromoc', color: '#e63946' },
  { id: 'galp', name: 'Galp', color: '#ff6b35' },
  { id: 'total', name: 'TotalEnergies', color: '#1d3557' },
  { id: 'engen', name: 'Engen', color: '#2a9d8f' },
  { id: 'puma', name: 'Puma', color: '#e9c46a' },
];

export const fuelPrices = {
  gasolina: { price: 87.42, unit: 'MT/L', trend: 'up', change: '+2.3%' },
  diesel: { price: 91.15, unit: 'MT/L', trend: 'down', change: '-1.1%' },
  petroleo: { price: 65.80, unit: 'MT/L', trend: 'stable', change: '0.0%' },
};

export const createStations = () => [
  {
    id: 1, name: 'Petromoc Xiquelene', group: 'petromoc',
    location: 'Av. de Moçambique, Xiquelene', city: 'Maputo', province: 'Maputo Cidade',
    bairro: 'Xiquelene', lat: -25.9535, lng: 32.5732,
    phone: '+258 84 123 4567', hours: '06:00 - 22:00', isOpen: true, ownerId: 2,
    rating: 4.5, reviews: 128,
    fuel: {
      gasolina: { level: 78, capacity: 50000, unit: 'L' },
      diesel: { level: 42, capacity: 40000, unit: 'L' },
      petroleo: { level: 10, capacity: 20000, unit: 'L' },
    },
    lastUpdate: '2 minutos atrás', distance: 1.2,
    dailyConsumption: { gasolina: 2200, diesel: 1800, petroleo: 600 },
  },
  {
    id: 2, name: 'Galp Sommerschield', group: 'galp',
    location: 'Av. Julius Nyerere, Sommerschield', city: 'Maputo', province: 'Maputo Cidade',
    bairro: 'Sommerschield', lat: -25.9662, lng: 32.5804,
    phone: '+258 84 234 5678', hours: '05:00 - 23:00', isOpen: true, ownerId: 2,
    rating: 4.8, reviews: 256,
    fuel: {
      gasolina: { level: 95, capacity: 60000, unit: 'L' },
      diesel: { level: 88, capacity: 50000, unit: 'L' },
      petroleo: { level: 65, capacity: 30000, unit: 'L' },
    },
    lastUpdate: '5 minutos atrás', distance: 2.8,
    dailyConsumption: { gasolina: 3100, diesel: 2500, petroleo: 900 },
  },
  {
    id: 3, name: 'TotalEnergies Matola', group: 'total',
    location: 'EN1, Matola', city: 'Matola', province: 'Maputo Província',
    bairro: 'Matola A', lat: -25.9621, lng: 32.4588,
    phone: '+258 84 345 6789', hours: '06:00 - 21:00', isOpen: true, ownerId: 2,
    rating: 3.9, reviews: 87,
    fuel: {
      gasolina: { level: 15, capacity: 45000, unit: 'L' },
      diesel: { level: 5, capacity: 35000, unit: 'L' },
      petroleo: { level: 0, capacity: 25000, unit: 'L' },
    },
    lastUpdate: '10 minutos atrás', distance: 5.4,
    dailyConsumption: { gasolina: 1500, diesel: 1200, petroleo: 400 },
  },
  {
    id: 4, name: 'Engen Baixa', group: 'engen',
    location: 'Av. 25 de Setembro, Baixa', city: 'Maputo', province: 'Maputo Cidade',
    bairro: 'Baixa', lat: -25.9692, lng: 32.5732,
    phone: '+258 84 456 7890', hours: '24 horas', isOpen: true, ownerId: 2,
    rating: 4.2, reviews: 195,
    fuel: {
      gasolina: { level: 60, capacity: 55000, unit: 'L' },
      diesel: { level: 45, capacity: 45000, unit: 'L' },
      petroleo: { level: 30, capacity: 20000, unit: 'L' },
    },
    lastUpdate: '1 minuto atrás', distance: 0.8,
    dailyConsumption: { gasolina: 2800, diesel: 2200, petroleo: 700 },
  },
  {
    id: 5, name: 'Puma Machava', group: 'puma',
    location: 'Av. das Indústrias, Machava', city: 'Matola', province: 'Maputo Província',
    bairro: 'Machava', lat: -25.9480, lng: 32.4900,
    phone: '+258 84 567 8901', hours: '06:00 - 20:00', isOpen: false, ownerId: 2,
    rating: 3.5, reviews: 42,
    fuel: {
      gasolina: { level: 0, capacity: 40000, unit: 'L' },
      diesel: { level: 0, capacity: 30000, unit: 'L' },
      petroleo: { level: 0, capacity: 15000, unit: 'L' },
    },
    lastUpdate: '1 hora atrás', distance: 7.1,
    dailyConsumption: { gasolina: 0, diesel: 0, petroleo: 0 },
  },
  {
    id: 6, name: 'Petromoc Museu', group: 'petromoc',
    location: 'Av. Ahmed Sekou Touré, Museu', city: 'Maputo', province: 'Maputo Cidade',
    bairro: 'Museu', lat: -25.9710, lng: 32.5690,
    phone: '+258 84 678 9012', hours: '05:30 - 22:30', isOpen: true, ownerId: 2,
    rating: 4.0, reviews: 156,
    fuel: {
      gasolina: { level: 52, capacity: 50000, unit: 'L' },
      diesel: { level: 70, capacity: 40000, unit: 'L' },
      petroleo: { level: 25, capacity: 20000, unit: 'L' },
    },
    lastUpdate: '8 minutos atrás', distance: 3.5,
    dailyConsumption: { gasolina: 2000, diesel: 1600, petroleo: 500 },
  },
  {
    id: 7, name: 'Galp Zimpeto', group: 'galp',
    location: 'EN1, Zimpeto', city: 'Maputo', province: 'Maputo Cidade',
    bairro: 'Zimpeto', lat: -25.8870, lng: 32.5400,
    phone: '+258 84 789 0123', hours: '06:00 - 21:00', isOpen: true, ownerId: 2,
    rating: 3.7, reviews: 63,
    fuel: {
      gasolina: { level: 33, capacity: 45000, unit: 'L' },
      diesel: { level: 20, capacity: 35000, unit: 'L' },
      petroleo: { level: 55, capacity: 25000, unit: 'L' },
    },
    lastUpdate: '15 minutos atrás', distance: 9.2,
    dailyConsumption: { gasolina: 1800, diesel: 1400, petroleo: 600 },
  },
  {
    id: 8, name: 'TotalEnergies Polana', group: 'total',
    location: 'Av. Marginal, Polana', city: 'Maputo', province: 'Maputo Cidade',
    bairro: 'Polana', lat: -25.9750, lng: 32.5900,
    phone: '+258 84 890 1234', hours: '24 horas', isOpen: true, ownerId: 2,
    rating: 4.9, reviews: 312,
    fuel: {
      gasolina: { level: 90, capacity: 70000, unit: 'L' },
      diesel: { level: 85, capacity: 55000, unit: 'L' },
      petroleo: { level: 72, capacity: 35000, unit: 'L' },
    },
    lastUpdate: '30 segundos atrás', distance: 1.5,
    dailyConsumption: { gasolina: 3500, diesel: 2800, petroleo: 1100 },
  },
];

export const provinces = [
  'Todas', 'Maputo Cidade', 'Maputo Província', 'Gaza', 'Inhambane',
  'Sofala', 'Manica', 'Tete', 'Zambézia', 'Nampula', 'Niassa', 'Cabo Delgado',
];

export const notifications = [
  { id: 1, text: 'Petromoc Xiquelene actualizou combustível', time: '2 min', read: false, type: 'update' },
  { id: 2, text: 'Galp Sommerschield está quase cheia', time: '15 min', read: false, type: 'info' },
  { id: 3, text: 'Puma Machava está sem combustível', time: '1h', read: true, type: 'alert' },
  { id: 4, text: 'Nova bomba adicionada: TotalEnergies Polana', time: '2h', read: true, type: 'success' },
  { id: 5, text: 'Engen Baixa actualizou horário', time: '3h', read: true, type: 'update' },
  { id: 6, text: 'Alerta: TotalEnergies Matola com nível crítico', time: '4h', read: true, type: 'alert' },
];

export const activityLog = [
  { id: 1, action: 'Reabastecimento', station: 'Galp Sommerschield', fuel: 'Gasolina', amount: '+15,000 L', time: '10:32', user: 'Operador João' },
  { id: 2, action: 'Actualização', station: 'Petromoc Xiquelene', fuel: 'Diesel', amount: 'Nível: 42%', time: '10:15', user: 'Sistema' },
  { id: 3, action: 'Alerta Crítico', station: 'TotalEnergies Matola', fuel: 'Petróleo', amount: '0%', time: '09:45', user: 'Sistema' },
  { id: 4, action: 'Reabastecimento', station: 'Engen Baixa', fuel: 'Gasolina', amount: '+20,000 L', time: '09:20', user: 'Operador Ana' },
  { id: 5, action: 'Bomba Fechada', station: 'Puma Machava', fuel: '-', amount: '-', time: '08:00', user: 'Carlos Mondlane' },
  { id: 6, action: 'Actualização', station: 'Petromoc Museu', fuel: 'Diesel', amount: 'Nível: 70%', time: '07:50', user: 'Sistema' },
];

export function simulateFuelChange(level) {
  const delta = (Math.random() - 0.55) * 3;
  return Math.max(0, Math.min(100, Math.round((level + delta) * 10) / 10));
}

export function generateHistory() {
  const hours = ['06:00','08:00','10:00','12:00','14:00','16:00','18:00','20:00'];
  return hours.map((h, i) => ({
    time: h,
    gasolina: Math.max(0, Math.round(90 - i * (8 + Math.random() * 5))),
    diesel: Math.max(0, Math.round(85 - i * (6 + Math.random() * 4))),
    petroleo: Math.max(0, Math.round(70 - i * (5 + Math.random() * 6))),
  }));
}

export function getStationStatus(station) {
  const avg = (station.fuel.gasolina.level + station.fuel.diesel.level + station.fuel.petroleo.level) / 3;
  if (avg >= 40) return 'available';
  if (avg >= 15) return 'low';
  return 'empty';
}

export function getStatusColor(status) {
  if (status === 'available') return '#22c55e';
  if (status === 'low') return '#eab308';
  return '#ef4444';
}

export function getStatusLabel(status) {
  if (status === 'available') return 'Disponível';
  if (status === 'low') return 'Pouco Combustível';
  return 'Sem Combustível';
}

export function getFuelColor(level) {
  if (level >= 60) return '#22c55e';
  if (level >= 30) return '#eab308';
  return '#ef4444';
}

export function getGroupInfo(groupId) {
  return fuelGroups.find((g) => g.id === groupId);
}

export function formatNumber(n) {
  return n.toLocaleString('pt-MZ');
}
