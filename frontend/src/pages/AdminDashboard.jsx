import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';

// Import sub-components
import AdminOverview from '../components/admin/AdminOverview.jsx';
import AdminDoctors from '../components/admin/AdminDoctors.jsx';
import AdminBeds from '../components/admin/AdminBeds.jsx';
import AdminPharmacy from '../components/admin/AdminPharmacy.jsx';
import AdminBilling from '../components/admin/AdminBilling.jsx';
import AdminEmergency from '../components/admin/AdminEmergency.jsx';
import AdminPatients from '../components/admin/AdminPatients.jsx';

const AdminDashboard = () => {
  const token = localStorage.getItem('medicare_token');

  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);

  // Tab specific details
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [beds, setBeds] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [bills, setBills] = useState([]);
  const [dispatchResult, setDispatchResult] = useState(null);

  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab') || 'overview';
    setActiveTab(tab);
  }, [window.location.search]);

  useEffect(() => {
    fetchDashboardData();
  }, [activeTab]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      // Load counters stats
      const statsRes = await axios.get('/api/admin/stats', { headers });
      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
        setCharts(statsRes.data.charts);
      }

      // Load active tab data
      if (activeTab === 'doctors') {
        const docRes = await axios.get('/api/doctors', { headers });
        setDoctors(docRes.data.data);
      } else if (activeTab === 'patients') {
        const patRes = await axios.get('/api/patients', { headers });
        setPatients(patRes.data.data);
      } else if (activeTab === 'beds') {
        const bedRes = await axios.get('/api/emergency/beds', { headers });
        setBeds(bedRes.data.data);
      } else if (activeTab === 'pharmacy') {
        const medRes = await axios.get('/api/pharmacy', { headers });
        setMedicines(medRes.data.data);
      } else if (activeTab === 'billing') {
        const billRes = await axios.get('/api/billing', { headers });
        setBills(billRes.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDoctor = async (doctorPayload) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.post('/api/auth/register', doctorPayload, { headers });
      if (res.data.success) {
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReleaseBed = async (bedId) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.patch(`/api/emergency/beds/${bedId}/release`, {}, { headers });
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDispatchAmbulance = async ({ pickupLocation }) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.post('/api/emergency/ambulance/dispatch', {
        pickupLocation,
        emergencyType: 'Cardiac Arrest'
      }, { headers });
      if (res.data.success) {
        setDispatchResult(res.data.dispatchDetails);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-in fade-in duration-200">
        
        {/* Title */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">Administrative Command</h1>
            <p className="text-xs text-slate-450">Clinical resource allocations and metrics overview.</p>
          </div>
          <span className="text-xs font-semibold bg-emerald-50 dark:bg-emerald-955/20 text-emerald-600 px-3 py-1.5 rounded-xl border border-emerald-100">
            🛡️ HIPAA Audit Active
          </span>
        </div>

        {/* Tab switcher */}
        {loading && !stats ? (
          <div className="flex items-center justify-center h-96">
            <Activity className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : (
          <>
            {activeTab === 'overview' && <AdminOverview stats={stats} charts={charts} />}
            {activeTab === 'doctors' && <AdminDoctors doctors={doctors} onAddDoctor={handleAddDoctor} />}
            {activeTab === 'patients' && <AdminPatients patients={patients} />}
            {activeTab === 'beds' && <AdminBeds beds={beds} onReleaseBed={handleReleaseBed} />}
            {activeTab === 'pharmacy' && <AdminPharmacy medicines={medicines} />}
            {activeTab === 'billing' && <AdminBilling bills={bills} />}
            {activeTab === 'emergency' && <AdminEmergency onDispatchAmbulance={handleDispatchAmbulance} dispatchResult={dispatchResult} />}
          </>
        )}

      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
