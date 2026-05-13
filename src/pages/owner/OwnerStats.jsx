import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Fuel, CheckCircle, AlertTriangle, RefreshCw, DollarSign, TrendingUp, Droplets, Activity, PieChart, BarChart3 } from 'lucide-react';
import { getStationStatus, fuelPrices, formatNumber, getGroupInfo } from '../../data/mockData';

export default function OwnerStats({ stations }) {
  const activeCount = stations.filter(s => s.isOpen).length;
  const emptyCount = stations.filter(s => getStationStatus(s) === 'empty').length;

  const totalGasolina = stations.reduce((a, s) => a + Math.round((s.fuel.gasolina.level / 100) * s.fuel.gasolina.capacity), 0);
  const totalDiesel = stations.reduce((a, s) => a + Math.round((s.fuel.diesel.level / 100) * s.fuel.diesel.capacity), 0);
  const totalPetroleo = stations.reduce((a, s) => a + Math.round((s.fuel.petroleo.level / 100) * s.fuel.petroleo.capacity), 0);

  const valorTotal = (totalGasolina * fuelPrices.gasolina.price) + (totalDiesel * fuelPrices.diesel.price) + (totalPetroleo * fuelPrices.petroleo.price);
  
  const dailyRev = stations.reduce((a, s) => a + (s.dailyConsumption.gasolina * fuelPrices.gasolina.price) + (s.dailyConsumption.diesel * fuelPrices.diesel.price), 0);

  const brandInfo = stations.length > 0 ? getGroupInfo(stations[0].group) : null;

  return (
    <div style={s.container}>
      {brandInfo && (
        <div style={s.brandBanner}>
          <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }} style={{ ...s.brandDot, background: brandInfo.color }}></motion.div>
          <span style={s.brandName}>Monitorização Activa — {brandInfo.name}</span>
        </div>
      )}

      <div style={s.mainGrid}>
        <div style={s.cardsCol}>
          <div style={s.grid2}>
            <div style={s.statCard}>
              <div style={s.cardIcon}><DollarSign size={20} color="#22c55e" /></div>
              <motion.p key={valorTotal} initial={{ scale: 1.1, color: '#22c55e' }} animate={{ scale: 1, color: '#fff' }} style={s.cardVal}>
                {formatNumber(Math.round(valorTotal / 1000))}k MT
              </motion.p>
              <p style={s.cardLbl}>Valor em Stock (Live)</p>
            </div>
            <div style={s.statCard}>
              <div style={s.cardIcon}><TrendingUp size={20} color="#14b8a6" /></div>
              <motion.p key={dailyRev} initial={{ y: -5, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={s.cardVal}>
                {formatNumber(Math.round(dailyRev / 1000))}k MT
              </motion.p>
              <p style={s.cardLbl}>Receita Estimada</p>
            </div>
            <div style={s.statCard}>
              <div style={s.cardIcon}><Fuel size={20} color="#3b82f6" /></div>
              <p style={s.cardVal}>{stations.length}</p>
              <p style={s.cardLbl}>Postos Ligados</p>
            </div>
            <div style={s.statCard}>
              <div style={s.cardIcon}><Activity size={20} color="#eab308" /></div>
              <p style={s.cardVal}>{stations.reduce((a,s)=>a+s.reviews,0)}</p>
              <p style={s.cardLbl}>Feedback Total</p>
            </div>
          </div>
        </div>

        <div style={s.chartCol}>
          <div style={s.chartCard}>
            <div style={s.chartHeader}>
              <BarChart3 size={16} color="#14b8a6" />
              <span style={s.chartTitle}>Níveis de Tanque (Litros Reais)</span>
            </div>
            <div style={s.barChart}>
              {[
                { label: 'Gasolina', key: 'gasolina', val: totalGasolina, color: '#22c55e' },
                { label: 'Diesel', key: 'diesel', val: totalDiesel, color: '#3b82f6' },
                { label: 'Petróleo', key: 'petroleo', val: totalPetroleo, color: '#eab308' }
              ].map(item => {
                const max = stations.reduce((a, s) => a + (s.fuel[item.key]?.capacity || 0), 0);
                const pct = max > 0 ? (item.val / max) * 100 : 0;
                return (
                  <div key={item.label} style={s.barRow}>
                    <div style={s.barInfo}><span style={s.barLabel}>{item.label}</span><span style={s.barVal}>{formatNumber(item.val)} L</span></div>
                    <div style={s.barOuter}><motion.div animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 50 }} style={{ ...s.barInner, background: item.color }}></motion.div></div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div style={s.bottomGrid}>
        <div style={s.chartCard}>
          <div style={s.chartHeader}><PieChart size={16} color="#14b8a6" /><span style={s.chartTitle}>Estado de Operação</span></div>
          <div style={s.pieMock}>
             <div style={s.pieSegmentWrap}>
                <motion.div animate={{ width: stations.length > 0 ? `${(activeCount / stations.length) * 100}%` : '0%' }} style={{ ...s.pieSegment, background: '#22c55e' }}></motion.div>
                <motion.div animate={{ width: stations.length > 0 ? `${(emptyCount / stations.length) * 100}%` : '0%' }} style={{ ...s.pieSegment, background: '#ef4444' }}></motion.div>
             </div>
             <div style={s.pieLabels}>
                <div style={s.pLabel}><span style={{ ...s.pDot, background: '#22c55e' }}></span> Operacional ({activeCount})</div>
                <div style={s.pLabel}><span style={{ ...s.pDot, background: '#ef4444' }}></span> Crítico ({emptyCount})</div>
             </div>
          </div>
        </div>

        <div style={s.chartCard}>
          <div style={s.chartHeader}><RefreshCw size={16} color="#14b8a6" /><span style={s.chartTitle}>Variação de Stock (Live Path)</span></div>
          <div style={s.lineChart}>
            <svg viewBox="0 0 400 100" style={s.svg}>
              <motion.path 
                initial={{ d: "M0,80 L50,70 L100,85 L150,50 L200,60 L250,30 L300,45 L350,10 L400,20" }}
                animate={{ 
                  d: [
                    "M0,80 L50,70 L100,85 L150,50 L200,60 L250,30 L300,45 L350,10 L400,20",
                    "M0,75 L50,65 L100,80 L150,45 L200,55 L250,25 L300,40 L350,5 L400,15",
                    "M0,80 L50,70 L100,85 L150,50 L200,60 L250,30 L300,45 L350,10 L400,20"
                  ]
                }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                fill="none" stroke="#14b8a6" strokeWidth="3" 
              />
            </svg>
            <div style={s.svgLabels}><span>Seg</span><span>Ter</span><span>Qua</span><span>Qui</span><span>Sex</span><span>Sáb</span><span>Dom</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  container: { marginBottom: 24 },
  brandBanner: { display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(20,184,166,0.08)', padding: '8px 16px', borderRadius: 20, width: 'fit-content', marginBottom: 20, border: '1px solid rgba(20,184,166,0.15)' },
  brandDot: { width: 10, height: 10, borderRadius: '50%' },
  brandName: { fontSize: '0.8rem', fontWeight: 700, color: '#14b8a6', letterSpacing: '0.5px', textTransform: 'uppercase' },
  mainGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 },
  statCard: { padding: 18, borderRadius: 18, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', position: 'relative', overflow: 'hidden' },
  cardIcon: { width: 38, height: 38, borderRadius: 12, background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  cardVal: { fontSize: '1.35rem', fontWeight: 800, color: '#fff', marginBottom: 2 },
  cardLbl: { fontSize: '0.75rem', color: '#5a5a6e', fontWeight: 500 },
  chartCol: { display: 'flex' },
  chartCard: { flex: 1, padding: 22, borderRadius: 24, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column' },
  chartHeader: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 22 },
  chartTitle: { fontSize: '0.88rem', fontWeight: 700, color: '#8b8b9e' },
  barChart: { display: 'flex', flexDirection: 'column', gap: 16, flex: 1, justifyContent: 'center' },
  barRow: { display: 'flex', flexDirection: 'column', gap: 8 },
  barInfo: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  barLabel: { fontSize: '0.75rem', color: '#8b8b9e', fontWeight: 500 },
  barVal: { fontSize: '0.85rem', fontWeight: 700, color: '#fff' },
  barOuter: { height: 7, background: 'rgba(255,255,255,0.03)', borderRadius: 4, overflow: 'hidden' },
  barInner: { height: '100%', borderRadius: 4 },
  bottomGrid: { display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 18 },
  pieMock: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20 },
  pieSegmentWrap: { height: 14, display: 'flex', borderRadius: 7, overflow: 'hidden', background: 'rgba(255,255,255,0.02)' },
  pieSegment: { height: '100%' },
  pieLabels: { display: 'flex', gap: 18 },
  pLabel: { display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.75rem', color: '#8b8b9e', fontWeight: 500 },
  pDot: { width: 9, height: 9, borderRadius: '50%' },
  lineChart: { flex: 1, position: 'relative' },
  svg: { width: '100%', height: 90 },
  svgLabels: { display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: '0.7rem', color: '#5a5a6e', fontWeight: 500 },
};
