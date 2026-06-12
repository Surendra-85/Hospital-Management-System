import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bed, ShieldAlert, Truck, Clock, Activity, Check } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';

const EmergencyDashboard = () => {
  const token = localStorage.getItem('medicare_token');

  const [beds, setBeds] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Dispatch fields
  const [pickupLocation, setPickupLocation] = useState('');
  const [caseType, setCaseType] = useState('Cardiac Arrest');
  const [activeDispatch, setActiveDispatch] = useState(null);

  useEffect(() => {
    fetchEmergencyData();
  }, []);

  const fetchEmergencyData = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const bedRes = await axios.get('/api/emergency/beds', { headers });
      setBeds(bedRes.data.data);
      
      const statsRes = await axios.get('/api/emergency/beds/stats', { headers });
      setStats(statsRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDispatchSubmit = async (e) => {
    e.preventDefault();
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.post('/api/emergency/ambulance/dispatch', {
        pickupLocation,
        emergencyType: caseType
      }, { headers });

      if (res.data.success) {
        setActiveDispatch(res.data.dispatchDetails);
        setPickupLocation('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && beds.length === 0) {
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
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">Trauma Emergency Command</h1>
          <p className="text-xs text-slate-455">Manage ICU critical bed availability and ambulance fleet trackers.</p>
        </div>

        {/* Counters */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div className="p-5 bg-rose-50/50 dark:bg-rose-955/15 border border-rose-100 dark:border-rose-900/35 rounded-2xl flex items-center gap-4">
              <ShieldAlert className="w-6 h-6 text-rose-500" />
              <div>
                <div className="text-[10px] text-rose-500 font-bold uppercase">Total Beds</div>
                <div className="text-xl font-bold dark:text-white">{stats.total}</div>
              </div>
            </div>

            <div className="p-5 bg-emerald-50/50 dark:bg-emerald-955/15 border border-emerald-100 dark:border-emerald-900/35 rounded-2xl flex items-center gap-4">
              <Check className="w-6 h-6 text-emerald-500" />
              <div>
                <div className="text-[10px] text-emerald-500 font-bold uppercase">Available</div>
                <div className="text-xl font-bold dark:text-white">{stats.available}</div>
              </div>
            </div>

            <div className="p-5 bg-sky-50/50 dark:bg-sky-955/15 border border-sky-100 dark:border-sky-900/35 rounded-2xl flex items-center gap-4">
              <Bed className="w-6 h-6 text-primary" />
              <div>
                <div className="text-[10px] text-primary font-bold uppercase">ICU Wards</div>
                <div className="text-xl font-bold dark:text-white">{stats.types?.ICU?.available} Free</div>
              </div>
            </div>

            <div className="p-5 bg-amber-50/50 dark:bg-amber-955/15 border border-amber-100 dark:border-amber-900/35 rounded-2xl flex items-center gap-4">
              <Truck className="w-6 h-6 text-amber-500" />
              <div>
                <div className="text-[10px] text-amber-500 font-bold uppercase">Ambulances</div>
                <div className="text-xl font-bold dark:text-white">Active</div>
              </div>
            </div>
          </div>
        )}

        {/* Layout details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Beds Map Layout */}
          <div className="lg:col-span-8 space-y-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase">Live Beds Status</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {beds.map(bed => (
                <div key={bed._id} className="p-4 bg-white dark:bg-slate-900 border border-slate-205/60 dark:border-slate-800 rounded-2xl flex flex-col justify-between h-32">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{bed.bedNumber}</span>
                    <span className={`h-2.5 w-2.5 rounded-full ${
                      bed.status === 'available' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                    }`}></span>
                  </div>
                  <div className="mt-4">
                    <div className="text-[9px] text-slate-400 uppercase font-semibold">{bed.type} • {bed.ward}</div>
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5 truncate">
                      {bed.status === 'occupied' ? bed.allocatedPatientName : 'Vacant'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live dispatches console */}
          <div className="lg:col-span-4 space-y-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase">Trauma Dispatch Console</h3>
            <form onSubmit={handleDispatchSubmit} className="bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Emergency Incident Location</label>
                <input 
                  type="text" required placeholder="E.g., Terminal 2 Highway crossing" value={pickupLocation} onChange={(e) => setPickupLocation(e.target.value)}
                  className="bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2 text-xs outline-none focus:border-rose-500 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Trauma Code Category</label>
                <select 
                  value={caseType} onChange={(e) => setCaseType(e.target.value)}
                  className="bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2 text-xs outline-none dark:text-white"
                >
                  <option value="Cardiac Arrest">Cardiac Arrest (Code Blue)</option>
                  <option value="Accident Trauma">Accident Trauma (Code Red)</option>
                  <option value="Stroke Stroke code">Stroke code</option>
                </select>
              </div>

              <button type="submit" className="w-full bg-rose-550 hover:bg-rose-600 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow">
                <Truck className="w-4 h-4" /> Dispatch Ambulance
              </button>
            </form>

            {/* Active dispatch detail logs */}
            {activeDispatch && (
              <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-rose-400">
                  <span>🚨 Vehicle Dispatch active</span>
                  <span>ETA: {activeDispatch.etaMinutes}m</span>
                </div>
                <div className="text-xs space-y-1.5 text-slate-300">
                  <div><strong>Alert Ref:</strong> {activeDispatch.alertId}</div>
                  <div><strong>Pickup coordinate:</strong> {activeDispatch.pickupLocation}</div>
                  <div><strong>Incident Category:</strong> {activeDispatch.emergencyType}</div>
                  <div><strong>Roster Driver:</strong> {activeDispatch.driverName} ({activeDispatch.driverPhone})</div>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};

export default EmergencyDashboard;
