export const users = [
  { id: 1, name: 'Administrador FuelMoz', email: 'admin@fuelmoz.co.mz', password: 'admin123', role: 'admin', avatar: 'A' },
  { id: 2, name: 'Carlos Mondlane', email: 'carlos@fuelmoz.co.mz', password: 'dono123', role: 'owner', avatar: 'C' },
  { id: 3, name: 'Maria Silva', email: 'user@fuelmoz.co.mz', password: 'user123', role: 'user', avatar: 'M' },
  { id: 4, name: 'Sebastião Baloi', email: 'sebastiao@fuelmoz.co.mz', password: 'dono123', role: 'owner', avatar: 'S' },
  { id: 5, name: 'Ana Coana', email: 'ana@fuelmoz.co.mz', password: 'dono123', role: 'owner', avatar: 'A' },
  { id: 6, name: 'Júlio Chissano', email: 'julio@fuelmoz.co.mz', password: 'dono123', role: 'owner', avatar: 'J' },
  { id: 7, name: 'Pedro Macuácua', email: 'pedro@fuelmoz.co.mz', password: 'frent123', role: 'frentista', avatar: 'P', stationId: 1 },
  { id: 8, name: 'Joana Tembe', email: 'joana@fuelmoz.co.mz', password: 'frent123', role: 'frentista', avatar: 'J', stationId: 2 },
  { id: 9, name: 'Rui Sitoe', email: 'rui@fuelmoz.co.mz', password: 'frent123', role: 'frentista', avatar: 'R', stationId: 6 },
  { id: 10, name: 'Celina Nhaca', email: 'celina@fuelmoz.co.mz', password: 'frent123', role: 'frentista', avatar: 'C', stationId: 8 },
  { id: 11, name: 'Alberto Macie', email: 'alberto@fuelmoz.co.mz', password: 'frent123', role: 'frentista', avatar: 'A', stationId: 3 },
  { id: 12, name: 'Fátima Cossa', email: 'fatima@fuelmoz.co.mz', password: 'frent123', role: 'frentista', avatar: 'F', stationId: 4 },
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

const fuelTypeNames = {
  gasolina: 'Gasolina',
  diesel: 'Diesel',
  petroleo: 'Petróleo',
};

function generateMachines(stationId, count) {
  const machines = [];
  const defaultFuels = ['gasolina', 'diesel'];
  
  for (let i = 0; i < count; i++) {
    const fuels = defaultFuels.map(fuelType => {
      const capacity = fuelType === 'gasolina' ? 5000 : 4000;
      const fillPercent = 15 + Math.random() * 80;
      const currentLiters = Math.round((fillPercent / 100) * capacity);
      const consumptionRate = Math.round(40 + Math.random() * 160);
      
      return {
        id: `F-${fuelType}-${i}`,
        type: fuelType,
        name: fuelTypeNames[fuelType],
        capacity,
        currentLiters,
        consumptionRate,
        status: currentLiters <= 0 ? 'empty' : currentLiters / capacity < 0.1 ? 'critical' : currentLiters / capacity < 0.25 ? 'low' : 'active',
      };
    });

    machines.push({
      id: `S${stationId}-M${i + 1}`,
      name: `Bomba ${i + 1}`,
      fuels,
      lastRefill: new Date(Date.now() - Math.random() * 86400000 * 3).toISOString(),
    });
  }
  return machines;
}

export const createStations = () => [
  {
    id: 1, name: 'Petromoc Xiquelene', group: 'petromoc',
    location: 'Av. de Moçambique, Xiquelene', city: 'Maputo', province: 'Maputo Cidade',
    bairro: 'Xiquelene', lat: -25.9535, lng: 32.5732,
    phone: '+258 84 123 4567', hours: '06:00 - 22:00', openTime: 6, closeTime: 22, isOpen: true, ownerId: 2,
    rating: 4.5, reviews: 128, demand: 2.5,
    services: { ar: true, carWash: false, atm: true, wc: true, loja: true, restaurante: false },
    fuel: {
      gasolina: { level: 78, capacity: 50000, unit: 'L' },
      diesel: { level: 42, capacity: 40000, unit: 'L' },
      petroleo: { level: 10, capacity: 20000, unit: 'L' },
    },
    lastUpdate: 'agora mesmo', distance: 1.2,
    dailyConsumption: { gasolina: 2200, diesel: 1800, petroleo: 600 },
    machines: generateMachines(1, 4, ['gasolina', 'gasolina', 'diesel', 'diesel']),
  },
  {
    id: 6, name: 'Petromoc Museu', group: 'petromoc',
    location: 'Av. Ahmed Sekou Touré, Museu', city: 'Maputo', province: 'Maputo Cidade',
    bairro: 'Museu', lat: -25.9710, lng: 32.5690,
    phone: '+258 84 678 9012', hours: '05:30 - 22:30', openTime: 5.5, closeTime: 22.5, isOpen: true, ownerId: 2,
    rating: 4.0, reviews: 156, demand: 1.2,
    services: { ar: true, carWash: true, atm: false, wc: true, loja: false, restaurante: false },
    fuel: {
      gasolina: { level: 52, capacity: 50000, unit: 'L' },
      diesel: { level: 70, capacity: 40000, unit: 'L' },
      petroleo: { level: 25, capacity: 20000, unit: 'L' },
    },
    lastUpdate: 'agora mesmo', distance: 3.5,
    dailyConsumption: { gasolina: 2000, diesel: 1600, petroleo: 500 },
    machines: generateMachines(6, 3, ['gasolina', 'diesel', 'petroleo']),
  },
  {
    id: 2, name: 'Galp Sommerschield', group: 'galp',
    location: 'Av. Julius Nyerere, Sommerschield', city: 'Maputo', province: 'Maputo Cidade',
    bairro: 'Sommerschield', lat: -25.9662, lng: 32.5804,
    phone: '+258 84 234 5678', hours: '05:00 - 23:00', openTime: 5, closeTime: 23, isOpen: true, ownerId: 4,
    rating: 4.8, reviews: 256, demand: 3.0,
    services: { ar: true, carWash: true, atm: true, wc: true, loja: true, restaurante: true },
    fuel: {
      gasolina: { level: 95, capacity: 60000, unit: 'L' },
      diesel: { level: 88, capacity: 50000, unit: 'L' },
      petroleo: { level: 65, capacity: 30000, unit: 'L' },
    },
    lastUpdate: 'agora mesmo', distance: 2.8,
    dailyConsumption: { gasolina: 3100, diesel: 2500, petroleo: 900 },
    machines: generateMachines(2, 5, ['gasolina', 'gasolina', 'diesel', 'diesel', 'petroleo']),
  },
  {
    id: 7, name: 'Galp Zimpeto', group: 'galp',
    location: 'EN1, Zimpeto', city: 'Maputo', province: 'Maputo Cidade',
    bairro: 'Zimpeto', lat: -25.8870, lng: 32.5400,
    phone: '+258 84 789 0123', hours: '06:00 - 21:00', openTime: 6, closeTime: 21, isOpen: true, ownerId: 4,
    rating: 3.7, reviews: 63, demand: 0.8,
    services: { ar: true, carWash: false, atm: false, wc: true, loja: false, restaurante: false },
    fuel: {
      gasolina: { level: 33, capacity: 45000, unit: 'L' },
      diesel: { level: 20, capacity: 35000, unit: 'L' },
      petroleo: { level: 55, capacity: 25000, unit: 'L' },
    },
    lastUpdate: 'agora mesmo', distance: 9.2,
    dailyConsumption: { gasolina: 1800, diesel: 1400, petroleo: 600 },
    machines: generateMachines(7, 2, ['gasolina', 'diesel']),
  },
  {
    id: 3, name: 'TotalEnergies Matola', group: 'total',
    location: 'EN1, Matola', city: 'Matola', province: 'Maputo Província',
    bairro: 'Matola A', lat: -25.9621, lng: 32.4588,
    phone: '+258 84 345 6789', hours: '06:00 - 21:00', openTime: 6, closeTime: 21, isOpen: true, ownerId: 5,
    rating: 3.9, reviews: 87, demand: 2.0,
    services: { ar: true, carWash: false, atm: true, wc: false, loja: true, restaurante: false },
    fuel: {
      gasolina: { level: 15, capacity: 45000, unit: 'L' },
      diesel: { level: 5, capacity: 35000, unit: 'L' },
      petroleo: { level: 0, capacity: 25000, unit: 'L' },
    },
    lastUpdate: 'agora mesmo', distance: 5.4,
    dailyConsumption: { gasolina: 1500, diesel: 1200, petroleo: 400 },
    machines: generateMachines(3, 4, ['gasolina', 'diesel', 'gasolina', 'petroleo']),
  },
  {
    id: 8, name: 'TotalEnergies Polana', group: 'total',
    location: 'Av. Marginal, Polana', city: 'Maputo', province: 'Maputo Cidade',
    bairro: 'Polana', lat: -25.9750, lng: 32.5900,
    phone: '+258 84 890 1234', hours: '24 horas', openTime: 0, closeTime: 24, isOpen: true, ownerId: 5,
    rating: 4.9, reviews: 312, demand: 3.5,
    services: { ar: true, carWash: true, atm: true, wc: true, loja: true, restaurante: true },
    fuel: {
      gasolina: { level: 90, capacity: 70000, unit: 'L' },
      diesel: { level: 85, capacity: 55000, unit: 'L' },
      petroleo: { level: 72, capacity: 35000, unit: 'L' },
    },
    lastUpdate: 'agora mesmo', distance: 1.5,
    dailyConsumption: { gasolina: 3500, diesel: 2800, petroleo: 1100 },
    machines: generateMachines(8, 5, ['gasolina', 'gasolina', 'diesel', 'diesel', 'petroleo']),
  },
  {
    id: 4, name: 'Engen Baixa', group: 'engen',
    location: 'Av. 25 de Setembro, Baixa', city: 'Maputo', province: 'Maputo Cidade',
    bairro: 'Baixa', lat: -25.9692, lng: 32.5732,
    phone: '+258 84 456 7890', hours: '24 horas', openTime: 0, closeTime: 24, isOpen: true, ownerId: 6,
    rating: 4.2, reviews: 195, demand: 2.8,
    services: { ar: true, carWash: false, atm: true, wc: true, loja: true, restaurante: false },
    fuel: {
      gasolina: { level: 60, capacity: 55000, unit: 'L' },
      diesel: { level: 45, capacity: 45000, unit: 'L' },
      petroleo: { level: 30, capacity: 20000, unit: 'L' },
    },
    lastUpdate: 'agora mesmo', distance: 0.8,
    dailyConsumption: { gasolina: 2800, diesel: 2200, petroleo: 700 },
    machines: generateMachines(4, 4, ['gasolina', 'diesel', 'gasolina', 'petroleo']),
  },
  {
    id: 5, name: 'Puma Machava', group: 'puma',
    location: 'Av. das Indústrias, Machava', city: 'Matola', province: 'Maputo Província',
    bairro: 'Machava', lat: -25.9480, lng: 32.4900,
    phone: '+258 84 567 8901', hours: '06:00 - 20:00', openTime: 6, closeTime: 20, isOpen: false, ownerId: 6,
    rating: 3.5, reviews: 42, demand: 0.5,
    services: { ar: false, carWash: false, atm: false, wc: false, loja: false, restaurante: false },
    fuel: {
      gasolina: { level: 0, capacity: 40000, unit: 'L' },
      diesel: { level: 0, capacity: 30000, unit: 'L' },
      petroleo: { level: 0, capacity: 15000, unit: 'L' },
    },
    lastUpdate: 'agora mesmo', distance: 7.1,
    dailyConsumption: { gasolina: 0, diesel: 0, petroleo: 0 },
    machines: generateMachines(5, 2, ['gasolina', 'diesel']),
  },
];

export function isStationOpenNow(station) {
  if (station.closeTime === 24 && station.openTime === 0) return true; // 24h
  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;
  return currentHour >= station.openTime && currentHour < station.closeTime;
}

export const provinces = [
  'Todas', 'Maputo Cidade', 'Maputo Província', 'Gaza', 'Inhambane',
  'Sofala', 'Manica', 'Tete', 'Zambézia', 'Nampula', 'Niassa', 'Cabo Delgado',
];

export const notifications = [
  { id: 1, text: 'Petromoc Xiquelene actualizou combustível', time: '2 min', read: false, type: 'update' },
  { id: 2, text: 'Galp Sommerschield está quase cheia', time: '15 min', read: false, type: 'info' },
  { id: 3, text: 'Puma Machava está sem combustível', time: '1h', read: true, type: 'alert' },
  { id: 4, text: 'Nova bomba adicionada: TotalEnergies Polana', time: '2h', read: true, type: 'success' },
];

export const activityLog = [
  { id: 1, action: 'Reabastecimento', station: 'Galp Sommerschield', fuel: 'Gasolina', amount: '+15,000 L', time: '10:32', user: 'Sistema' },
  { id: 2, action: 'Actualização', station: 'Petromoc Xiquelene', fuel: 'Diesel', amount: 'Nível: 42%', time: '10:15', user: 'Sistema' },
  { id: 3, action: 'Alerta Crítico', station: 'TotalEnergies Matola', fuel: 'Petróleo', amount: '0%', time: '09:45', user: 'Sistema' },
];

export function simulateFuelChange(level, demand = 1) {
  const consumption = (Math.random() * 0.4) * demand;
  const jitter = (Math.random() - 0.5) * 0.1;
  const newLevel = level - consumption + jitter;
  
  if (newLevel < 2) return Math.min(100, 80 + Math.random() * 20);
  
  return Math.max(0, Math.min(100, Math.round(newLevel * 100) / 100));
}

export function simulateMachineConsumption(machine) {
  const updatedFuels = machine.fuels.map(fuel => {
    if (fuel.status === 'empty' || fuel.currentLiters <= 0) {
      if (Math.random() < 0.05) {
        return {
          ...fuel,
          currentLiters: Math.round(fuel.capacity * (0.7 + Math.random() * 0.3)),
          status: 'active',
        };
      }
      return { ...fuel, currentLiters: 0, status: 'empty' };
    }

    const consumption = (0.5 + Math.random() * 2.5) * (fuel.consumptionRate / 100);
    const jitter = (Math.random() - 0.5) * 0.3;
    const newLiters = Math.max(0, fuel.currentLiters - consumption + jitter);
    const pct = newLiters / fuel.capacity;

    let status = 'active';
    if (newLiters <= 0) status = 'empty';
    else if (pct < 0.1) status = 'critical';
    else if (pct < 0.25) status = 'low';

    return {
      ...fuel,
      currentLiters: Math.round(newLiters * 10) / 10,
      status,
    };
  });

  return { ...machine, fuels: updatedFuels };
}

export function getTimeToEmpty(fuel) {
  if (fuel.currentLiters <= 0 || fuel.consumptionRate <= 0) return 0;
  return Math.round((fuel.currentLiters / fuel.consumptionRate) * 100) / 100;
}

export function formatTimeToEmpty(hours) {
  if (hours <= 0) return 'Esgotada';
  if (hours < 1) {
    const mins = Math.round(hours * 60);
    return `${mins} min`;
  }
  if (hours < 24) {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return m > 0 ? `${h}h ${m}min` : `${h}h`;
  }
  const days = Math.floor(hours / 24);
  const remainHours = Math.round(hours % 24);
  return `${days}d ${remainHours}h`;
}

export function getMachineStatusInfo(status) {
  switch (status) {
    case 'active': return { label: 'Operacional', color: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)' };
    case 'low': return { label: 'Baixo', color: '#eab308', bg: 'rgba(234,179,8,0.1)', border: 'rgba(234,179,8,0.2)' };
    case 'critical': return { label: 'Crítico', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)' };
    case 'empty': return { label: 'Vazia', color: '#6b7280', bg: 'rgba(107,114,128,0.1)', border: 'rgba(107,114,128,0.2)' };
    case 'maintenance': return { label: 'Manutenção', color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', border: 'rgba(139,92,246,0.2)' };
    default: return { label: 'Desconhecido', color: '#5a5a6e', bg: 'rgba(90,90,110,0.1)', border: 'rgba(90,90,110,0.2)' };
  }
}

export function getMachineFuelColor(pct) {
  if (pct >= 0.6) return '#22c55e';
  if (pct >= 0.3) return '#eab308';
  if (pct >= 0.1) return '#f97316';
  return '#ef4444';
}

export function findMostUrgentMachine(machines) {
  if (!machines || machines.length === 0) return null;
  let urgentMachine = null;
  let urgentFuel = null;
  let minTime = Infinity;

  machines.forEach(m => {
    m.fuels.forEach(f => {
      if (f.status === 'empty') return;
      const time = getTimeToEmpty(f);
      if (time < minTime) {
        minTime = time;
        urgentMachine = m;
        urgentFuel = f;
      }
    });
  });

  if (!urgentMachine) return null;
  return { machine: urgentMachine, fuel: urgentFuel, timeToEmpty: minTime };
}

export function generateSalesHistory() {
  const fuelTypes = ['gasolina', 'diesel', 'petroleo'];
  const sales = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const time = new Date(now - (i * 15 + Math.random() * 10) * 60000);
    const fuelType = fuelTypes[Math.floor(Math.random() * fuelTypes.length)];
    const liters = Math.round((5 + Math.random() * 55) * 10) / 10;
    const price = fuelPrices[fuelType].price;
    sales.push({
      id: `sale-${i}`,
      time: time.toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit' }),
      fuelType,
      fuelTypeName: fuelTypeNames[fuelType],
      liters,
      total: Math.round(liters * price * 100) / 100,
      machineId: `M${Math.floor(Math.random() * 4) + 1}`,
      plate: `M${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}-${100 + Math.floor(Math.random() * 900)}`,
    });
  }
  return sales;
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

const EXACT_ROADS = {
  1: [ [[-25.9505, 32.5732], [-25.9535, 32.5732], [-25.9565, 32.5732]], [[-25.9535, 32.5702], [-25.9535, 32.5732], [-25.9535, 32.5762]] ],
  2: [ [[-25.9632, 32.5804], [-25.9662, 32.5804], [-25.9692, 32.5804]], [[-25.9662, 32.5774], [-25.9662, 32.5804], [-25.9662, 32.5834]] ],
  3: [ [[-25.9621, 32.4558], [-25.9621, 32.4588], [-25.9621, 32.4618]], [[-25.9591, 32.4588], [-25.9621, 32.4588], [-25.9651, 32.4588]] ],
  4: [ [[-25.9692, 32.5702], [-25.9692, 32.5732], [-25.9692, 32.5762]], [[-25.9662, 32.5732], [-25.9692, 32.5732], [-25.9722, 32.5732]] ],
  5: [ [[-25.9480, 32.4870], [-25.9480, 32.4900], [-25.9480, 32.4930]], [[-25.9450, 32.4900], [-25.9480, 32.4900], [-25.9510, 32.4900]] ],
  6: [ [[-25.9710, 32.5660], [-25.9710, 32.5690], [-25.9710, 32.5720]], [[-25.9680, 32.5690], [-25.9710, 32.5690], [-25.9740, 32.5690]] ],
  7: [ [[-25.8840, 32.5400], [-25.8870, 32.5400], [-25.8900, 32.5400]], [[-25.8870, 32.5370], [-25.8870, 32.5400], [-25.8870, 32.5430]] ],
  8: [ [[-25.9720, 32.5900], [-25.9750, 32.5900], [-25.9780, 32.5900]], [[-25.9750, 32.5870], [-25.9750, 32.5900], [-25.9750, 32.5930]] ],
};

function getFallbackRoads(lat, lng) {
  return [
    [[lat - 0.003, lng], [lat, lng], [lat + 0.003, lng]],
    [[lat, lng - 0.003], [lat, lng], [lat, lng + 0.003]]
  ];
}

export function generateTrafficAround(stationId, lat, lng) {
  const roads = EXACT_ROADS[stationId] || getFallbackRoads(lat, lng);
  const segments = [];
  const colors = ['#ef4444', '#f97316', '#22c55e', '#22c55e', '#22c55e'];
  
  roads.forEach((road, rIdx) => {
    for (let i = 0; i < road.length - 1; i++) {
      const p1 = road[i];
      const p2 = road[i+1];
      const mid = [ p1[0] + (p2[0]-p1[0])*0.5, p1[1] + (p2[1]-p1[1])*0.5 ];
      
      segments.push({
        id: `traf-${stationId}-${rIdx}-${i}-1`,
        positions: [p1, mid],
        color: colors[Math.floor(Math.random() * colors.length)],
        weight: 4
      });
      segments.push({
        id: `traf-${stationId}-${rIdx}-${i}-2`,
        positions: [mid, p2],
        color: colors[Math.floor(Math.random() * colors.length)],
        weight: 4
      });
    }
  });
  return segments;
}

export function generateCarsAround(stationId, lat, lng) {
  const roads = EXACT_ROADS[stationId] || getFallbackRoads(lat, lng);
  const cars = [];
  
  roads.forEach((road, rIdx) => {
    const p1 = road[0];
    const p2 = road[road.length - 1];
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    
    // Calcula o angulo da rua para alinhar o carro perfeitamente
    let angle = Math.atan2(dx, dy) * (180 / Math.PI);
    if (Math.random() > 0.5) angle += 180; // Metade dos carros na direcao oposta
    
    // Gerar 2 ou 3 carros por rua
    const numCars = 2 + Math.floor(Math.random() * 2);
    for(let i=0; i<numCars; i++) {
      const t = 0.1 + Math.random() * 0.8; // Posicao ao longo da linha
      const carLat = p1[0] + dx * t;
      const carLng = p1[1] + dy * t;
      
      cars.push({
        id: `car-${stationId}-${rIdx}-${i}`,
        lat: carLat,
        lng: carLng,
        angle: Math.round(angle)
      });
    }
  });
  
  return cars;
}
