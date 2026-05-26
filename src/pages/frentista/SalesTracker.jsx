import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fuelPrices, formatNumber } from '../../data/mockData';
import {
  ShoppingCart, Plus, Check, CheckCircle, Fuel, DollarSign,
  Droplets, TrendingUp, Hash, Car, Gauge, ChevronRight
} from 'lucide-react';

export default function SalesTracker({ machines, sales, onSale, todayTotal, todayLiters }) {
  const [showForm, setShowForm] = useState(false);
  const [selectedMachineId, setSelectedMachineId] = useState('');
  const [selectedFuelType, setSelectedFuelType] = useState('');
  const [liters, setLiters] = useState('');
  const [plate, setPlate] = useState('');
  const [toast, setToast] = useState(null);

  const selectedMachine = machines.find(m => m.id === selectedMachineId);
  const selectedFuel = selectedMachine?.fuels.find(f => f.type === selectedFuelType);

  const activeMachines = machines.filter(m => m.fuels.some(f => f.status !== 'empty' && f.currentLiters > 0));
  
  const handleMachineSelect = (mId) => {
    setSelectedMachineId(mId);
    setSelectedFuelType(''); // reset fuel selection
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedMachine || !selectedFuel || !liters || Number(liters) <= 0) return;

    const price = fuelPrices[selectedFuel.type]?.price || 0;
    const litrosNum = Number(liters);
    const total = Math.round(litrosNum * price * 100) / 100;

    const sale = {
      id: `sale-${Date.now()}`,
      time: new Date().toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit' }),
      fuelType: selectedFuel.type,
      fuelTypeName: selectedFuel.name,
      liters: litrosNum,
      total,
      machineId: selectedMachine.id,
      machineName: selectedMachine.name,
      plate: plate || 'Sem matrícula',
    };

    onSale(sale);
    setToast({ text: `✅ ${litrosNum} L de ${selectedFuel.name} registados com sucesso.`, type: 'success' });
    setTimeout(() => setToast(null), 4000);

    // Reset
    setLiters('');
    setPlate('');
    setSelectedMachineId('');
    setSelectedFuelType('');
    setShowForm(false);
  };

  const maxLiters = selectedFuel ? Math.floor(selectedFuel.currentLiters) : 0;
  const previewTotal = selectedFuel && liters
    ? Math.round(Number(liters) * (fuelPrices[selectedFuel.type]?.price || 0) * 100) / 100
    : 0;

  return (
    <div>
      {/* Toast de confirmação */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            style={s.toast}
          >
            <Check size={16} color="#22c55e" />
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={s.dayStats}>
        <div style={s.dayStat}>
          <div style={{ ...s.dayIcon, background: 'rgba(34,197,94,0.1)' }}>
            <DollarSign size={18} color="#22c55e" />
          </div>
          <div>
            <motion.p key={Math.round(todayTotal)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={s.dayVal}>
              {formatNumber(Math.round(todayTotal))} MT
            </motion.p>
            <p style={s.dayLabel}>Receita do Turno</p>
          </div>
        </div>
        <div style={s.dayStat}>
          <div style={{ ...s.dayIcon, background: 'rgba(59,130,246,0.1)' }}>
            <Droplets size={18} color="#3b82f6" />
          </div>
          <div>
            <motion.p key={Math.round(todayLiters)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={s.dayVal}>
              {formatNumber(Math.round(todayLiters))} L
            </motion.p>
            <p style={s.dayLabel}>Volume Despachado</p>
          </div>
        </div>
        <div style={s.dayStat}>
          <div style={{ ...s.dayIcon, background: 'rgba(234,179,8,0.1)' }}>
            <Hash size={18} color="#eab308" />
          </div>
          <div>
            <p style={s.dayVal}>{sales.length}</p>
            <p style={s.dayLabel}>Transacções Efectuadas</p>
          </div>
        </div>
      </div>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => setShowForm(!showForm)}
        style={{
          ...s.newSaleBtn,
          background: showForm ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, #14b8a6, #0d9488)',
          color: showForm ? '#e4e4e7' : '#fff',
          border: showForm ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent',
        }}
      >
        {showForm ? 'Cancelar Registo' : <><Plus size={16} /> Registar Nova Venda</>}
      </motion.button>

      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            style={s.form}
          >
            <h4 style={s.formTitle}>
              <ShoppingCart size={18} color="#14b8a6" />
              Terminal de Registo
            </h4>

            {/* Máquina */}
            <div style={s.field}>
              <label style={s.label}>1. Máquina (Bomba)</label>
              <div style={s.selectGrid}>
                {activeMachines.map(m => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleMachineSelect(m.id)}
                    style={{
                      ...s.optionBtn,
                      background: selectedMachineId === m.id ? 'rgba(20,184,166,0.15)' : 'rgba(255,255,255,0.03)',
                      borderColor: selectedMachineId === m.id ? 'rgba(20,184,166,0.4)' : 'rgba(255,255,255,0.06)',
                      color: selectedMachineId === m.id ? '#14b8a6' : '#a1a1aa',
                    }}
                  >
                    <Gauge size={16} />
                    {m.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Mangueira / Combustível */}
            <AnimatePresence>
              {selectedMachine && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={s.field}>
                  <label style={s.label}>2. Mangueira (Combustível)</label>
                  <div style={s.selectGrid}>
                    {selectedMachine.fuels.filter(f => f.status !== 'empty' && f.currentLiters > 0).map(f => (
                      <button
                        key={f.type}
                        type="button"
                        onClick={() => setSelectedFuelType(f.type)}
                        style={{
                          ...s.optionBtn,
                          background: selectedFuelType === f.type ? 'rgba(20,184,166,0.15)' : 'rgba(255,255,255,0.03)',
                          borderColor: selectedFuelType === f.type ? 'rgba(20,184,166,0.4)' : 'rgba(255,255,255,0.06)',
                          color: selectedFuelType === f.type ? '#14b8a6' : '#a1a1aa',
                        }}
                      >
                        <Droplets size={16} />
                        {f.name} <span style={s.optSub}>({Math.round(f.currentLiters)}L disp.)</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {selectedFuel && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                  <div style={s.fieldGroup}>
                    {/* Litros */}
                    <div style={s.field}>
                      <label style={s.label}>
                        3. Quantidade (Litros)
                        <span style={s.maxLabel}>(máx: {formatNumber(maxLiters)} L)</span>
                      </label>
                      <input
                        type="number"
                        min="1"
                        max={maxLiters}
                        step="0.1"
                        value={liters}
                        onChange={e => setLiters(e.target.value)}
                        placeholder="Ex: 25.5"
                        style={s.input}
                        required
                      />
                      <div style={s.quickBtns}>
                        {[10, 20, 30, 50, 100].map(v => (
                          <button key={v} type="button" onClick={() => setLiters(String(Math.min(v, maxLiters)))}
                            style={s.quickBtn}>{v}L</button>
                        ))}
                      </div>
                    </div>

                    {/* Matrícula */}
                    <div style={s.field}>
                      <label style={s.label}>
                        4. Matrícula do Veículo <span style={s.maxLabel}>(Opcional)</span>
                      </label>
                      <input
                        type="text"
                        value={plate}
                        onChange={e => setPlate(e.target.value.toUpperCase())}
                        placeholder="Ex: MAA-123"
                        style={s.input}
                        maxLength={10}
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {previewTotal > 0 && (
              <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} style={s.preview}>
                <div style={s.previewRow}>
                  <span style={s.previewLabel}>Combustível</span>
                  <span style={s.previewVal}>{selectedFuel?.name}</span>
                </div>
                <div style={s.previewRow}>
                  <span style={s.previewLabel}>Preço/Litro</span>
                  <span style={s.previewVal}>{fuelPrices[selectedFuel?.type]?.price} MT</span>
                </div>
                <div style={s.previewRow}>
                  <span style={s.previewLabel}>Volume</span>
                  <span style={s.previewVal}>{liters} L</span>
                </div>
                <div style={{ ...s.previewRow, borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 12, marginTop: 8 }}>
                  <span style={{ ...s.previewLabel, fontWeight: 700, color: '#e4e4e7', fontSize: '0.9rem' }}>Valor a Cobrar</span>
                  <motion.span
                    key={previewTotal}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{ ...s.previewVal, fontSize: '1.2rem', fontWeight: 800, color: '#22c55e' }}
                  >
                    {formatNumber(previewTotal)} MT
                  </motion.span>
                </div>
              </motion.div>
            )}

            <button
              type="submit"
              disabled={!selectedFuel || !liters || Number(liters) <= 0}
              style={{
                ...s.submitBtn,
                opacity: (!selectedFuel || !liters || Number(liters) <= 0) ? 0.4 : 1,
                cursor: (!selectedFuel || !liters || Number(liters) <= 0) ? 'not-allowed' : 'pointer'
              }}
            >
              <Check size={18} /> Confirmar Transacção
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      <div style={s.salesHeader}>
        <TrendingUp size={18} color="#14b8a6" />
        <h3 style={s.salesTitle}>Registo de Transacções ({sales.length})</h3>
      </div>

      <div style={s.salesList}>
        {sales.map((sale, i) => (
          <motion.div
            key={sale.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            style={s.saleCard}
          >
            <div style={s.saleLeft}>
              <div style={s.saleIcon}>
                <CheckCircle size={18} color="#14b8a6" />
              </div>
              <div>
                <div style={s.saleTopInfo}>
                  <span style={s.salePrimary}>{sale.liters} L {sale.fuelTypeName}</span>
                  <ChevronRight size={12} color="#5a5a6e" />
                  <span style={s.saleMachine}>{sale.machineName}</span>
                </div>
                <div style={s.saleSec}>
                  <span style={s.saleTime}>{sale.time}</span>
                  <span style={s.saleSep}>•</span>
                  <span>Viatura: {sale.plate || 'N/A'}</span>
                  <span style={s.saleSep}>•</span>
                  <span>ID: {sale.id}</span>
                </div>
              </div>
            </div>
            <div style={s.saleRight}>
              <span style={s.saleTotal}>{formatNumber(sale.total)} MT</span>
            </div>
          </motion.div>
        ))}

        {sales.length === 0 && (
          <div style={s.empty}>
            <ShoppingCart size={40} color="#3f3f46" />
            <p style={s.emptyText}>Sem histórico de transacções neste turno</p>
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  toast: {
    position: 'fixed', top: 30, left: '50%', transform: 'translateX(-50%)',
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '14px 24px', borderRadius: 14, zIndex: 9999,
    background: 'rgba(9,9,11,0.95)', backdropFilter: 'blur(20px)',
    border: '1px solid rgba(34,197,94,0.3)',
    color: '#22c55e', fontSize: '0.9rem', fontWeight: 600,
    boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
  },

  dayStats: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 },
  dayStat: {
    display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px',
    borderRadius: 16, background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)',
  },
  dayIcon: { width: 44, height: 44, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  dayVal: { fontSize: '1.2rem', fontWeight: 800, color: '#fff', fontVariantNumeric: 'tabular-nums' },
  dayLabel: { fontSize: '0.75rem', color: '#8b8b9e', marginTop: 2, fontWeight: 500 },

  newSaleBtn: {
    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 8, padding: '16px', borderRadius: 14, fontSize: '0.95rem',
    fontWeight: 700, cursor: 'pointer', marginBottom: 24,
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)', transition: 'all 0.2s',
  },

  form: {
    padding: '24px', borderRadius: 20, marginBottom: 32,
    background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)',
    backdropFilter: 'blur(10px)', overflow: 'hidden',
  },
  formTitle: {
    display: 'flex', alignItems: 'center', gap: 10,
    fontSize: '1.1rem', fontWeight: 700, color: '#fff', marginBottom: 24,
    paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.05)'
  },
  fieldGroup: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 },
  field: { marginBottom: 20 },
  label: {
    display: 'flex', alignItems: 'center', gap: 6,
    fontSize: '0.8rem', fontWeight: 700, color: '#e4e4e7', marginBottom: 10, letterSpacing: 0.5,
  },
  maxLabel: { color: '#8b8b9e', fontWeight: 500, marginLeft: 4 },
  
  selectGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 },
  optionBtn: {
    display: 'flex', alignItems: 'center', gap: 8, padding: '14px 16px',
    borderRadius: 12, border: '1px solid', cursor: 'pointer', transition: 'all 0.2s',
    fontSize: '0.85rem', fontWeight: 600,
  },
  optSub: { fontSize: '0.7rem', color: '#a1a1aa', fontWeight: 500 },

  input: {
    width: '100%', padding: '14px 16px', borderRadius: 12,
    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)',
    color: '#fff', fontSize: '1rem', fontFamily: 'inherit', outline: 'none', transition: 'border-color 0.2s',
  },
  quickBtns: { display: 'flex', gap: 8, marginTop: 10 },
  quickBtn: {
    padding: '6px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)', color: '#a1a1aa',
    fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s',
  },

  preview: {
    padding: '20px 24px', borderRadius: 16, marginBottom: 24,
    background: 'rgba(34,197,94,0.03)', border: '1px solid rgba(34,197,94,0.15)',
  },
  previewRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  previewLabel: { fontSize: '0.8rem', color: '#a1a1aa', fontWeight: 500 },
  previewVal: { fontSize: '0.9rem', fontWeight: 700, color: '#fff' },

  submitBtn: {
    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 8, padding: '16px', borderRadius: 14,
    background: '#14b8a6', color: '#fff', fontSize: '0.95rem', fontWeight: 700,
    border: 'none', boxShadow: '0 4px 20px rgba(20,184,166,0.2)', transition: 'opacity 0.2s',
  },

  salesHeader: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 },
  salesTitle: { fontSize: '1.05rem', fontWeight: 700, color: '#fff' },
  salesList: { display: 'flex', flexDirection: 'column', gap: 12 },
  saleCard: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '16px 20px', borderRadius: 16,
    background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)',
  },
  saleLeft: { display: 'flex', alignItems: 'center', gap: 16 },
  saleIcon: { width: 44, height: 44, borderRadius: 12, background: 'rgba(20,184,166,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  saleTopInfo: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 },
  salePrimary: { fontSize: '0.9rem', fontWeight: 700, color: '#fff' },
  saleMachine: { fontSize: '0.75rem', fontWeight: 600, color: '#a1a1aa', background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: 6 },
  saleSec: { display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: '#8b8b9e' },
  saleTime: { fontWeight: 600, color: '#a1a1aa' },
  saleSep: { fontSize: '0.6rem', color: '#5a5a6e' },
  saleTotal: { fontSize: '1.1rem', fontWeight: 800, color: '#22c55e', fontVariantNumeric: 'tabular-nums' },

  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', gap: 16, background: 'rgba(255,255,255,0.01)', borderRadius: 20, border: '1px dashed rgba(255,255,255,0.05)' },
  emptyText: { fontSize: '0.9rem', color: '#71717a', fontWeight: 500 },
};
