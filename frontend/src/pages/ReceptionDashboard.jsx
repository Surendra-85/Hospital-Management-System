import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';

// Import sub-components
import ReceptionQueue from '../components/reception/ReceptionQueue.jsx';
import ReceptionBeds from '../components/reception/ReceptionBeds.jsx';
import ReceptionBilling from '../components/reception/ReceptionBilling.jsx';

const ReceptionDashboard = () => {
  const token = localStorage.getItem('medicare_token');

  const [activeTab, setActiveTab] = useState('checkin');
  const [appointments, setAppointments] = useState([]);
  const [beds, setBeds] = useState([]);
  const [patients, setPatients] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab') || 'checkin';
    setActiveTab(tab);
  }, [window.location.search]);

  useEffect(() => {
    fetchReceptionData();
  }, [activeTab]);

  const fetchReceptionData = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };

      if (activeTab === 'checkin') {
        const apptRes = await axios.get('/api/appointments', { headers });
        setAppointments(apptRes.data.data);
      } else if (activeTab === 'beds') {
        const bedRes = await axios.get('/api/emergency/beds', { headers });
        setBeds(bedRes.data.data);
        const patRes = await axios.get('/api/patients', { headers });
        setPatients(patRes.data.data);
      } else if (activeTab === 'billing') {
        const billRes = await axios.get('/api/billing', { headers });
        setBills(billRes.data.data);
        const patRes = await axios.get('/api/patients', { headers });
        setPatients(patRes.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (apptId) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.patch(`/api/appointments/${apptId}/status`, { status: 'confirmed' }, { headers });
      fetchReceptionData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancel = async (apptId) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.patch(`/api/appointments/${apptId}/status`, { status: 'cancelled' }, { headers });
      fetchReceptionData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAllocateBed = async (bedId, patientId) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.patch(`/api/emergency/beds/${bedId}/allocate`, { patientId }, { headers });
      fetchReceptionData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReleaseBed = async (bedId) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.patch(`/api/emergency/beds/${bedId}/release`, {}, { headers });
      fetchReceptionData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateBill = async ({ patientId, items, discount }) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.post('/api/billing', { patientId, items, discount }, { headers });
      fetchReceptionData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-in fade-in duration-200">
        
        {/* Title */}
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">Reception Desk</h1>
          <p className="text-xs text-slate-455">Manage patient queues check-in and clinic bed maps.</p>
        </div>

        {loading && appointments.length === 0 && beds.length === 0 && bills.length === 0 ? (
          <div className="flex items-center justify-center h-96">
            <Activity className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : (
          <>
            {activeTab === 'checkin' && <ReceptionQueue appointments={appointments} onCheckIn={handleCheckIn} onCancel={handleCancel} />}
            {activeTab === 'beds' && <ReceptionBeds beds={beds} patients={patients} onAllocateBed={handleAllocateBed} onReleaseBed={handleReleaseBed} />}
            {activeTab === 'billing' && <ReceptionBilling patients={patients} bills={bills} onCreateBill={handleCreateBill} />}
          </>
        )}

      </div>
    </DashboardLayout>
  );
};

export default ReceptionDashboard;
