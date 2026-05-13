import React from 'react';
import { motion } from 'framer-motion';
import { Fuel, CheckCircle, AlertTriangle, RefreshCw, DollarSign, TrendingUp, Droplets, Activity } from 'lucide-react';
import { getStationStatus, fuelPrices, formatNumber } from '../../data/mockData';

export default function OwnerStats({ stations }) {
  const activeCount = stations.filter(s => s.isOpen).length;
  const emptyCount = stations.filter(s => getStationStatus(s) === 'empty').length;

  const totalGasolina = stations.reduce((a, s) => a + Math.round((s.fuel.gasolina.level / 100) * s.fuel.gasolina.capacity), 0);
  const totalDiesel = stations.reduce((a, s) => a + Math.round((s.fuel.diesel.level / 100) * s.fuel.diesel.capacity), 0);
  const totalPetroleo = stations.reduce((a, s) => a + Math.round((s.fuel.petroleo.level / 100) * s.fuel.petroleo.capacity), 0);

  const valorGasolina = totalGasolina * fuelPrices.gasolina.price;
  const valorDiesel = totalDiesel * fuelPrices.diesel.price;
  const valorPetroleo = totalPetroleo * fuelPrices.petroleo.price;
  const valorTotal = valorGasolina + valorDiesel + valorPetroleo;

  const dailyRevenue = stations.reduce((a, s) => {
    return a + (s.dailyConsumption.gasolina * fuelPrices.gasolina.price)
      + (s.dailyConsumption.diesel * fuelPrices.diesel.price)
      + (s.dailyConsumption.petroleo * fuelPrices.petroleo.price);
  }, 0);

  const cards = [
    { label: 'Total Bombas', value: stations.length, icon: <Fuel size={20} color="#14b8a6" />, color: '#14b8a6' },
    { label: 'Activas', value: activeCount, icon: <CheckCircle size={20} color="#22c55e" />, color: '#22c55e' },
    { label: 'Sem Combustível', value: emptyCount, icon: <AlertTriangle size={20} color="#ef4444" />, color: '#ef4444' },
    { label: 'Actualizações Hoje', value: 47, icon: <RefreshCw size={20} color="#3b82f6" />, color: '#3b82f6' },
  ];

  const finCards = [
    { label: 'Valor em Stock', value: `${(valorTotal / 1000000).toFixed(1)}M MT`, sub: `${formatNumber(totalGasolina + totalDiesel + totalPetroleo)} L total`, icon: <DollarSign size={20} color="#22c55e" />, color: '#22c55e' },
    { label: 'Receita Diária Est.', value: `${(dailyRevenue / 1000000).toFixed(2)}M MT`, sub: `${formatNumber(Math.round(dailyRevenue / stations.length))} MT/bomba`, icon: <TrendingUp size={20} color="#14b8a6" />, color: '#14b8a6' },
    { label: 'Gasolina em Stock', value: `${formatNumber(totalGasolina)} L`, sub: `${(valorGasolina / 1000000).toFixed(2)}M MT`, icon: <Droplets size={20} color="#eab308" />, color: '#eab308' },
    { label: 'Diesel em Stock', value: `${formatNumber(totalDiesel)} L`, sub: `${(valorDiesel / 1000000).toFixed(2)}M MT`, icon: <Activity size={20} color="#3b82f6" />, color: '#3b82f6' },
  ];

  return (
    <>
      <div style={s.grid4}>
        {cards.map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} style={s.card}>
            <div style={{ ...s.iconBox, background: `${c.color}10`, borderColor: `${c.color}20` }}>{c.icon}</div>
            <p style={s.val}>{c.value}</p>
            <p style={s.lbl}>{c.label}</p>
          </motion.div>
        ))}
      </div>

      <h3 style={s.subTitle}>Resumo Financeiro em Tempo Real</h3>
      <div style={s.grid4}>
        {finCards.map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.07 }} style={s.card}>
            <div style={{ ...s.iconBox, background: `${c.color}10`, borderColor: `${c.color}20` }}>{c.icon}</div>
            <p style={s.val}>{c.value}</p>
            <p style={s.lbl}>{c.label}</p>
            <p style={s.sub}>{c.sub}</p>
          </motion.div>
        ))}
      </div>

      <h3 style={s.subTitle}>Preços Actuais por Litro</h3>
      <div style={s.grid3}>
        {Object.entries(fuelPrices).map(([key, val], i) => (
          <motion.div key={key} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.07 }} style={s.priceCard}>
            <p style={s.priceName}>{key[0].toUpperCase() + key.slice(1)}</p>
            <p style={s.priceVal}>{val.price} <span style={s.priceUnit}>{val.unit}</span></p>
            <p style={{ fontSize: '0.72rem', color: val.trend === 'up' ? '#22c55e' : val.trend === 'down' ? '#ef4444' : '#8b8b9e' }}>{val.change}</p>
          </motion.div>
        ))}
      </div>
    </>
  );
}

const s = {
  grid4: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 },
  grid3: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 24 },
  card: { padding: 18, borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' },
  iconBox: { width: 40, height: 40, borderRadius: 12, border: '1px solid', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  val: { fontSize: '1.5rem', fontWeight: 700, marginBottom: 2, color: '#fff' },
  lbl: { fontSize: '0.78rem', color: '#8b8b9e' },
  sub: { fontSize: '0.7rem', color: '#5a5a6e', marginTop: 4 },
  subTitle: { fontSize: '1rem', fontWeight: 600, marginBottom: 14, color: '#fff' },
  priceCard: { padding: 16, borderRadius: 14, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' },
  priceName: { fontSize: '0.78rem', color: '#8b8b9e', marginBottom: 4 },
  priceVal: { fontSize: '1.2rem', fontWeight: 700, color: '#fff' },
  priceUnit: { fontSize: '0.65rem', color: '#5a5a6e', fontWeight: 400 },
};
