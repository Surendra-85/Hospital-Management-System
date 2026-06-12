import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Pill, Activity, Plus, Trash2, ArrowRight, ShieldCheck, AlertTriangle } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';

const PharmacyDashboard = () => {
  const token = localStorage.getItem('medicare_token');

  // Resource lists
  const [medicines, setMedicines] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // New medicine form
  const [showAddMed, setShowAddMed] = useState(false);
  const [name, setName] = useState('');
  const [genericName, setGenericName] = useState('');
  const [category, setCategory] = useState('Antibiotics');
  const [stock, setStock] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [shelfLocation, setShelfLocation] = useState('A-1');

  // Inline stock adjustment inputs mapping
  const [adjustingStock, setAdjustingStock] = useState({});

  useEffect(() => {
    fetchPharmacyData();
  }, []);

  const fetchPharmacyData = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const listRes = await axios.get('/api/pharmacy', { headers });
      setMedicines(listRes.data.data);

      const statsRes = await axios.get('/api/pharmacy/stats', { headers });
      setStats(statsRes.data.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMedicineSubmit = async (e) => {
    e.preventDefault();
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.post('/api/pharmacy', {
        name, genericName, category, stock, unitPrice, expiryDate, shelfLocation
      }, { headers });

      if (res.data.success) {
        setShowAddMed(false);
        setName('');
        setGenericName('');
        setStock('');
        setUnitPrice('');
        setExpiryDate('');
        fetchPharmacyData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRestockClick = async (medId) => {
    const change = adjustingStock[medId];
    if (!change || isNaN(change)) return;
    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.patch(`/api/pharmacy/${medId}/stock`, {
        stockChange: Number(change)
      }, { headers });
      setAdjustingStock({ ...adjustingStock, [medId]: '' });
      fetchPharmacyData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && medicines.length === 0) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Activity className="w-10 h-10 text-primary animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        
        {/* Title */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">Pharmacy Stock Room</h1>
            <p className="text-xs text-slate-455">Monitor drug inventory shelf catalogs and restock lists.</p>
          </div>
          <button 
            onClick={() => setShowAddMed(!showAddMed)}
            className="btn-primary py-2 px-4 text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Add Drug Stock
          </button>
        </div>

        {/* Counters */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-2xl flex items-center gap-4">
              <Pill className="w-6 h-6 text-primary" />
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase">Inventory Categories</div>
                <div className="text-xl font-bold dark:text-white">{stats.totalMedicines} Products</div>
              </div>
            </div>

            <div className="p-5 bg-rose-50/50 dark:bg-rose-955/15 border border-rose-100 dark:border-rose-900/35 rounded-2xl flex items-center gap-4">
              <AlertTriangle className="w-6 h-6 text-rose-500" />
              <div>
                <div className="text-[10px] text-rose-500 font-bold uppercase">Low Stock Alerts</div>
                <div className="text-xl font-bold dark:text-white">{stats.lowStockCount} Drugs</div>
              </div>
            </div>

            <div className="p-5 bg-amber-50/50 dark:bg-amber-955/15 border border-amber-100 dark:border-amber-900/35 rounded-2xl flex items-center gap-4">
              <Clock className="w-6 h-6 text-amber-500" />
              <div>
                <div className="text-[10px] text-amber-500 font-bold uppercase">Expiring soon</div>
                <div className="text-xl font-bold dark:text-white">{stats.expiringSoonCount} Batches</div>
              </div>
            </div>
          </div>
        )}

        {/* Add Med form */}
        {showAddMed && (
          <form onSubmit={handleAddMedicineSubmit} className="glass-card p-6 border border-primary/20 grid grid-cols-1 sm:grid-cols-3 gap-6 animate-in slide-in-from-top duration-200">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Brand Drug Name</label>
              <input type="text" required placeholder="E.g., Paracetamol 650mg" value={name} onChange={(e) => setName(e.target.value)} className="bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-primary text-slate-900 dark:text-white" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Generic formulation</label>
              <input type="text" required placeholder="E.g., Acetaminophen" value={genericName} onChange={(e) => setGenericName(e.target.value)} className="bg-slate-55 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-primary text-slate-900 dark:text-white" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="bg-slate-55 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none dark:text-white">
                <option value="Antibiotics">Antibiotics</option>
                <option value="Analgesics">Analgesics</option>
                <option value="Cardiovascular">Cardiovascular</option>
                <option value="Antidiabetic">Antidiabetic</option>
                <option value="Antihistamines">Antihistamines</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Initial Stock Count</label>
              <input type="number" required placeholder="E.g. 100" value={stock} onChange={(e) => setStock(e.target.value)} className="bg-slate-55 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-primary text-slate-900 dark:text-white" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Unit price (INR)</label>
              <input type="number" required placeholder="E.g. 12" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} className="bg-slate-55 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-primary text-slate-900 dark:text-white" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Batch Expiry Date</label>
              <input type="date" required value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} className="bg-slate-55 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none dark:text-white" />
            </div>
            <div className="sm:col-span-3 flex justify-end gap-3 pt-3">
              <button type="button" onClick={() => setShowAddMed(false)} className="btn-secondary py-2">Cancel</button>
              <button type="submit" className="btn-primary py-2 px-6">Save Product</button>
            </div>
          </form>
        )}

        {/* Stock table */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                <th className="p-4">Drug Details</th>
                <th className="p-4">Category</th>
                <th className="p-4">Expiry Date</th>
                <th className="p-4">Shelf location</th>
                <th className="p-4">Current Stock</th>
                <th className="p-4 text-right">Quick Refill Console</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs text-slate-700 dark:text-slate-200">
              {medicines.map(med => (
                <tr key={med._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40">
                  <td className="p-4">
                    <div className="font-semibold text-slate-900 dark:text-white">{med.name}</div>
                    <div className="text-[10px] text-slate-400">Generic: {med.genericName}</div>
                  </td>
                  <td className="p-4">{med.category}</td>
                  <td className="p-4 font-mono font-semibold">{med.expiryDate}</td>
                  <td className="p-4 font-mono font-bold text-primary">{med.shelfLocation}</td>
                  <td className="p-4">
                    <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold ${
                      med.stock < 10 
                        ? 'bg-rose-50 dark:bg-rose-955/30 text-rose-500' 
                        : 'bg-emerald-50 dark:bg-emerald-955/30 text-emerald-600'
                    }`}>
                      {med.stock} Units
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex gap-2 items-center justify-end">
                      <input 
                        type="number"
                        placeholder="+Qty"
                        value={adjustingStock[med._id] || ''}
                        onChange={(e) => setAdjustingStock({ ...adjustingStock, [med._id]: e.target.value })}
                        className="w-16 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-850 rounded-lg px-2 py-1 text-center outline-none text-slate-900 dark:text-white text-xs font-semibold"
                      />
                      <button 
                        onClick={() => handleRestockClick(med._id)}
                        className="bg-primary hover:opacity-95 text-white font-bold px-3 py-1 rounded-lg text-[10px] shadow-sm active:scale-95"
                      >
                        Refill
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default PharmacyDashboard;
