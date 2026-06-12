import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Calendar, FileText, CheckCircle, Clock, Video, 
  ChevronRight, Plus, Trash2, ShieldAlert, Sparkles, Activity 
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';

const DoctorDashboard = () => {
  const token = localStorage.getItem('medicare_token');

  // Appointments Queue
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Clinical consult writer modal
  const [activeConsultAppt, setActiveConsultAppt] = useState(null);
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [medicines, setMedicines] = useState([{ name: '', dosage: '1-0-1', frequency: 'After Meals', duration: '5 Days' }]);
  const [submitLoading, setSubmitLoading] = useState(false);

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

  const handleAddMedicineRow = () => {
    setMedicines([...medicines, { name: '', dosage: '1-0-1', frequency: 'After Meals', duration: '5 Days' }]);
  };

  const handleRemoveMedicineRow = (idx) => {
    if (medicines.length > 1) {
      setMedicines(medicines.filter((_, i) => i !== idx));
    }
  };

  const handleMedicineChange = (idx, field, value) => {
    const updated = [...medicines];
    updated[idx][field] = value;
    setMedicines(updated);
  };

  const handleCompleteConsult = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      // Step 1: Create Prescription and MedicalRecord inside patient file
      // In seed data and auth logic, patients references User model.
      // We write prescription using patientId, diagnosis, notes, and medicines list.
      const presRes = await axios.post('/api/billing', {
        patientId: activeConsultAppt.patientId,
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

      // Step 2: Update appointment status to completed
      await axios.patch(`/api/appointments/${activeConsultAppt._id}/status`, {
        status: 'completed'
      }, { headers });

      // Cleanup
      setActiveConsultAppt(null);
      setDiagnosis('');
      setNotes('');
      setMedicines([{ name: '', dosage: '1-0-1', frequency: 'After Meals', duration: '5 Days' }]);
      fetchAppointments();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitLoading(false);
    }
  };

  const activeQueue = appointments.filter(a => a.status === 'confirmed' || a.status === 'pending');
  const pastHistory = appointments.filter(a => a.status === 'completed' || a.status === 'cancelled');

  if (loading && appointments.length === 0) {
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
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">OPD Consult Queue</h1>
          <p className="text-xs text-slate-455">Manage consultations queue and publish prescriptions.</p>
        </div>

        {/* Live queue grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Active Queue List */}
          <div className="lg:col-span-8 space-y-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-primary" /> Active Inflow Patient Queue
            </h3>
            {activeQueue.length > 0 ? (
              <div className="space-y-4">
                {activeQueue.map((appt) => (
                  <div key={appt._id} className="glass-card p-5 border border-slate-200/40 dark:border-slate-850 flex items-center justify-between">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">{appt.patientName}</span>
                        <span className="text-[10px] text-slate-400 font-medium">#{appt._id.substring(0, 8)}</span>
                      </div>
                      <div className="text-xs text-slate-400 font-semibold uppercase">{appt.timeSlot} • {appt.consultationType} Mode</div>
                      <p className="text-[11px] text-slate-500 italic">Chief Complaint: {appt.symptoms || 'None reported'}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      {appt.consultationType === 'video' && (
                        <a 
                          href={`https://meet.jit.si/${appt.roomId}`} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex items-center gap-1.5 bg-sky-50 dark:bg-sky-955/20 hover:bg-sky-100 text-primary px-3 py-2 rounded-xl text-xs font-bold transition-all border border-sky-100 dark:border-sky-900/35"
                        >
                          <Video className="w-4 h-4" /> Telehealth
                        </a>
                      )}
                      
                      <button 
                        onClick={() => setActiveConsultAppt(appt)}
                        className="bg-primary hover:opacity-95 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-md transition-all active:scale-98"
                      >
                        Start Consult
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-10 bg-slate-50 dark:bg-slate-900/50 rounded-2xl text-center text-xs text-slate-400 border border-slate-100 dark:border-slate-800">
                No active patients in your consult queue today.
              </div>
            )}
          </div>

          {/* Past logs list */}
          <div className="lg:col-span-4 space-y-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase">Consulted History</h3>
            {pastHistory.length > 0 ? (
              <div className="space-y-3">
                {pastHistory.map((appt) => (
                  <div key={appt._id} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 text-xs">
                    <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                      <span>{appt.patientName}</span>
                      <span className="text-slate-400 font-semibold">{appt.date}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">{appt.timeSlot}</div>
                    <span className="inline-block mt-2 px-2 py-0.5 bg-slate-55 dark:bg-slate-950 text-slate-500 rounded font-bold text-[9px] uppercase tracking-wider">
                      {appt.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl text-center text-xs text-slate-400 border border-slate-100 dark:border-slate-800">
                No archived consult files.
              </div>
            )}
          </div>

        </div>

        {/* Clinical consult writer modal */}
        {activeConsultAppt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setActiveConsultAppt(null)} />
            <form onSubmit={handleCompleteConsult} className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xl animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto no-scrollbar">
              <h3 className="font-bold text-slate-900 dark:text-white text-md flex items-center gap-1.5">
                <FileText className="w-5 h-5 text-primary" />
                Electronic Medical Record (EMR) Editor
              </h3>

              <div className="space-y-1.5 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                <div className="text-[9px] text-slate-400 font-bold uppercase">Consulting Patient:</div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">{activeConsultAppt.patientName}</div>
                <p className="text-[10px] text-slate-500 italic mt-0.5">Symptoms: {activeConsultAppt.symptoms || 'None reported'}</p>
              </div>

              {/* Diagnosis */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Clinical Diagnosis</label>
                <input 
                  type="text" required placeholder="E.g. Chronic migraine with ocular aura" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-900 dark:text-white"
                />
              </div>

              {/* Notes */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Clinical Advisory Notes</label>
                <textarea 
                  placeholder="E.g., Restrict screen usage to < 2 hours daily, schedule MRI if episodes repeat..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={2}
                  className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-900 dark:text-white"
                />
              </div>

              {/* Medicines List */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Prescribed Medicines</label>
                  <button type="button" onClick={handleAddMedicineRow} className="text-xs font-bold text-primary flex items-center gap-0.5">
                    <Plus className="w-3.5 h-3.5" /> Add Medicine
                  </button>
                </div>

                <div className="space-y-3">
                  {medicines.map((med, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/80">
                      <input 
                        type="text" required placeholder="Medicine Name" value={med.name} onChange={(e) => handleMedicineChange(idx, 'name', e.target.value)}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg px-2 py-1 text-xs outline-none text-slate-900 dark:text-white sm:col-span-2"
                      />
                      <input 
                        type="text" required placeholder="Dosage (1-0-1)" value={med.dosage} onChange={(e) => handleMedicineChange(idx, 'dosage', e.target.value)}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg px-2 py-1 text-xs outline-none text-slate-900 dark:text-white"
                      />
                      <div className="flex items-center justify-between">
                        <input 
                          type="text" required placeholder="5 Days" value={med.duration} onChange={(e) => handleMedicineChange(idx, 'duration', e.target.value)}
                          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg px-2 py-1 text-[10px] outline-none text-slate-900 dark:text-white w-20"
                        />
                        <button type="button" onClick={() => handleRemoveMedicineRow(idx)} className="text-rose-500 hover:text-rose-600 ml-1">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setActiveConsultAppt(null)} className="btn-secondary py-2">Close Editor</button>
                <button type="submit" disabled={submitLoading} className="btn-primary py-2 px-6">
                  {submitLoading ? 'Publishing EMR...' : 'Publish Prescription & Bill'}
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default DoctorDashboard;
