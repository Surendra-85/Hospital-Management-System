import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';

// Import sub-components
import DoctorQueue from '../components/doctor/DoctorQueue.jsx';
import ConsultWriterModal from '../components/doctor/ConsultWriterModal.jsx';

const DoctorDashboard = () => {
  const token = localStorage.getItem('medicare_token');

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeConsultAppt, setActiveConsultAppt] = useState(null);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.get('/api/appointments', { headers });
      if (res.data.success) {
        setAppointments(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConsult = async ({ patientId, medicines, diagnosis, notes }) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      // Step 1: Create Prescription Invoice
      await axios.post('/api/billing', {
        patientId,
        items: [
          { description: 'OPD Clinical Consultation Fee', quantity: 1, unitPrice: 800, total: 800 },
          ...medicines.filter(m => m.name.trim()).map(m => ({
            description: `Prescribed: ${m.name} (${m.duration})`,
            quantity: 1,
            unitPrice: 150,
            total: 150
          }))
        ],
        discount: 0
      }, { headers });

      // Step 2: Complete appointment status
      await axios.patch(`/api/appointments/${activeConsultAppt._id}/status`, {
        status: 'completed'
      }, { headers });

      setActiveConsultAppt(null);
      fetchAppointments();
    } catch (err) {
      console.error(err);
    }
  };

  const activeQueue = appointments.filter(a => a.status === 'confirmed' || a.status === 'pending');
  const pastHistory = appointments.filter(a => a.status === 'completed' || a.status === 'cancelled');

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-in fade-in duration-200">
        
        {/* Title */}
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">OPD Consult Queue</h1>
          <p className="text-xs text-slate-455">Manage consultations queue and publish prescriptions.</p>
        </div>

        {loading && appointments.length === 0 ? (
          <div className="flex items-center justify-center h-96">
            <Activity className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : (
          <DoctorQueue 
            activeQueue={activeQueue} 
            pastHistory={pastHistory} 
            onStartConsult={setActiveConsultAppt} 
          />
        )}

        {/* Clinical writer modal */}
        {activeConsultAppt && (
          <ConsultWriterModal 
            appointment={activeConsultAppt}
            onSaveConsult={handleSaveConsult}
            onClose={() => setActiveConsultAppt(null)}
          />
        )}

      </div>
    </DashboardLayout>
  );
};

export default DoctorDashboard;
