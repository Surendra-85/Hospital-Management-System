import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, Calendar, Bed, CreditCard, Clock, 
  CheckCircle, Plus, Trash2, ShieldAlert, Activity 
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';

const ReceptionDashboard = () => {
  const token = localStorage.getItem('medicare_token');

  // Active Tab
  const [activeTab, setActiveTab] = useState('checkin');

  // Resource arrays
  const [appointments, setAppointments] = useState([]);
  const [beds, setBeds] = useState([]);
  const [patients, setPatients] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  // Bill Creator modal/form state
  const [billPatientId, setBillPatientId] = useState('');
  const [billItems, setBillItems] = useState([{ description: 'General Consultation', quantity: 1, unitPrice: 350 }]);
  const [billDiscount, setBillDiscount] = useState(0);
  const [billSuccess, setBillSuccess] = useState(null);

  // Bed Allocation fields
  const [allocatingBedId, setAllocatingBedId] = useState(null);
  const [allocatingPatientId, setAllocatingPatientId] = useState('');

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
        if (patRes.data.data.length > 0) {
          setBillPatientId(patRes.data.data[0].userId);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckInAppt = async (apptId) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.patch(`/api/appointments/${apptId}/status`, { status: 'confirmed' }, { headers });
      fetchReceptionData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelAppt = async (apptId) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.patch(`/api/appointments/${apptId}/status`, { status: 'cancelled' }, { headers });
      fetchReceptionData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAllocateBedSubmit = async (e) => {
    e.preventDefault();
    if (!allocatingPatientId) return;
    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.patch(`/api/emergency/beds/${allocatingBedId}/allocate`, {
        patientId: allocatingPatientId
      }, { headers });
      setAllocatingBedId(null);
      setAllocatingPatientId('');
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

  const handleAddBillItem = () => {
    setBillItems([...billItems, { description: '', quantity: 1, unitPrice: 0 }]);
  };

  const handleRemoveBillItem = (idx) => {
    if (billItems.length > 1) {
      setBillItems(billItems.filter((_, i) => i !== idx));
    }
  };

  const handleBillItemChange = (idx, field, value) => {
    const updated = [...billItems];
    updated[idx][field] = value;
    setBillItems(updated);
  };

  const handleCreateBillSubmit = async (e) => {
    e.preventDefault();
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.post('/api/billing', {
        patientId: billPatientId,
        items: billItems.map(item => ({
          description: item.description,
          quantity: Number(item.quantity) || 1,
          unitPrice: Number(item.unitPrice) || 0
        })),
        discount: Number(billDiscount)
      }, { headers });

      if (res.data.success) {
        setBillSuccess('🎉 Bill Invoice created successfully!');
        setBillItems([{ description: 'General Consultation', quantity: 1, unitPrice: 350 }]);
        setBillDiscount(0);
        fetchReceptionData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && appointments.length === 0 && beds.length === 0 && bills.length === 0) {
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
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">Reception Roster</h1>
          <p className="text-xs text-slate-455">Manage patient check-ins, bed occupancies, and billing desks.</p>
        </div>

        {/* Tab 1: Check-in */}
        {activeTab === 'checkin' && (
          <div className="space-y-6">
            <h2 className="text-md font-bold text-slate-900 dark:text-white uppercase tracking-tight">Inflow Check-In Queue</h2>
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                    <th className="p-4">Patient Name</th>
                    <th className="p-4">Doctor assigned</th>
                    <th className="p-4">Schedule date</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs text-slate-700 dark:text-slate-200">
                  {appointments.map(appt => (
                    <tr key={appt._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40">
                      <td className="p-4 font-semibold text-slate-900 dark:text-white">{appt.patientName}</td>
                      <td className="p-4 font-semibold text-slate-800 dark:text-slate-350">{appt.doctorName} <span className="text-[10px] text-slate-400 block font-normal">{appt.department}</span></td>
                      <td className="p-4">{appt.date} <span className="text-[10px] text-slate-400 block">{appt.timeSlot}</span></td>
                      <td className="p-4">
                        <span className={`inline-block font-bold px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider ${
                          appt.status === 'confirmed' || appt.status === 'completed'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                            : appt.status === 'pending'
                              ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
                              : 'bg-rose-50 dark:bg-rose-955/40 text-rose-500 dark:text-rose-400'
                        }`}>
                          {appt.status}
                        </span>
                      </td>
                      <td className="p-4 flex gap-2">
                        {appt.status === 'pending' && (
                          <>
                            <button 
                              onClick={() => handleCheckInAppt(appt._id)}
                              className="bg-primary text-white font-bold px-3 py-1.5 rounded-lg text-[10px] shadow active:scale-95 transition-all"
                            >
                              Check-In
                            </button>
                            <button 
                              onClick={() => handleCancelAppt(appt._id)}
                              className="text-rose-500 font-bold px-3 py-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg text-[10px]"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Bed allocations */}
        {activeTab === 'beds' && (
          <div className="space-y-6">
            <h2 className="text-md font-bold text-slate-900 dark:text-white uppercase tracking-tight">Hospital Wards Capacity Allocation</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {beds.map(bed => (
                <div key={bed._id} className="glass-card p-5 border border-slate-200/40 dark:border-slate-850 flex flex-col justify-between h-40">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-md text-slate-900 dark:text-white">{bed.bedNumber}</span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        bed.status === 'available' 
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' 
                          : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                      }`}>
                        {bed.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">{bed.type} Bed • {bed.ward}</div>
                  </div>

                  {bed.status === 'occupied' ? (
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex justify-between items-center">
                      <div className="min-w-0 flex-1">
                        <div className="text-[9px] text-slate-450 uppercase font-bold">Patient:</div>
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{bed.allocatedPatientName}</div>
                      </div>
                      <button 
                        onClick={() => handleReleaseBed(bed._id)}
                        className="text-[10px] font-bold text-rose-500 hover:underline shrink-0"
                      >
                        Release
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setAllocatingBedId(bed._id)}
                      className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-left text-xs text-primary font-bold hover:underline"
                    >
                      Allocate Bed
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Billings Desk */}
        {activeTab === 'billing' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Bill creation form */}
            <form onSubmit={handleCreateBillSubmit} className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-3xl p-6 space-y-6 shadow-sm">
              <h3 className="font-bold text-slate-900 dark:text-white text-md flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" /> Create New Bill Invoice
              </h3>

              {/* Patient */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Select Registered Patient</label>
                <select
                  value={billPatientId}
                  onChange={(e) => setBillPatientId(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none dark:text-white"
                >
                  {patients.map(p => (
                    <option key={p._id} value={p.userId}>{p.name} ({p.phone})</option>
                  ))}
                </select>
              </div>

              {/* Bill Items */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Invoice Charges Items</label>
                  <button type="button" onClick={handleAddBillItem} className="text-xs font-bold text-primary flex items-center gap-0.5">
                    <Plus className="w-3.5 h-3.5" /> Add Item
                  </button>
                </div>

                <div className="space-y-3">
                  {billItems.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                      <input 
                        type="text" required placeholder="Consult/Bed/Test..." value={item.description} onChange={(e) => handleBillItemChange(idx, 'description', e.target.value)}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg px-2 py-1 text-xs outline-none text-slate-900 dark:text-white sm:col-span-2"
                      />
                      <input 
                        type="number" required placeholder="Cost" value={item.unitPrice} onChange={(e) => handleBillItemChange(idx, 'unitPrice', e.target.value)}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg px-2 py-1 text-xs outline-none text-slate-900 dark:text-white"
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-slate-400">Qty: 1</span>
                        <button type="button" onClick={() => handleRemoveBillItem(idx)} className="text-rose-500 hover:text-rose-600">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Discount */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Discount (INR)</label>
                <input 
                  type="number" required value={billDiscount} onChange={(e) => setBillDiscount(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-900 dark:text-white"
                />
              </div>

              {billSuccess && (
                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl font-semibold border border-emerald-100 dark:border-emerald-900/35">
                  {billSuccess}
                </div>
              )}

              <button type="submit" className="w-full btn-primary py-3">
                Dispatch Invoice
              </button>
            </form>

            {/* Invoices list */}
            <div className="lg:col-span-7 space-y-6">
              <h3 className="text-xs font-bold text-slate-400 uppercase">Latest Invoices Issued</h3>
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                      <th className="p-4">Invoice No.</th>
                      <th className="p-4">Patient</th>
                      <th className="p-4">Total Amount</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs text-slate-700 dark:text-slate-200">
                    {bills.map(bill => (
                      <tr key={bill._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40">
                        <td className="p-4 font-mono font-bold">{bill.invoiceNumber}</td>
                        <td className="p-4 font-semibold text-slate-900 dark:text-white">{bill.patientName}</td>
                        <td className="p-4 font-semibold">₹{bill.total}</td>
                        <td className="p-4">
                          <span className={`inline-block font-bold px-2 py-0.5 rounded-full text-[9px] ${
                            bill.paymentStatus === 'paid' 
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' 
                              : 'bg-rose-50 dark:bg-rose-955/40 text-rose-505 dark:text-rose-400'
                          }`}>
                            {bill.paymentStatus.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* Allocate Bed Modal */}
        {allocatingBedId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setAllocatingBedId(null)} />
            <form onSubmit={handleAllocateBedSubmit} className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xl animate-in zoom-in-95 duration-200">
              <h3 className="font-bold text-slate-900 dark:text-white text-md flex items-center gap-1.5">
                <Bed className="w-5 h-5 text-primary" /> Allocate Wards Bed
              </h3>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Select Admitting Patient</label>
                <select
                  value={allocatingPatientId}
                  onChange={(e) => setAllocatingPatientId(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none dark:text-white"
                >
                  <option value="">-- Choose Patient --</option>
                  {patients.map(p => (
                    <option key={p._id} value={p.userId}>{p.name} ({p.phone})</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 justify-end pt-3">
                <button type="button" onClick={() => setAllocatingBedId(null)} className="btn-secondary py-2">Cancel</button>
                <button type="submit" className="btn-primary py-2 px-6">Allocate Bed</button>
              </div>
            </form>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default ReceptionDashboard;
