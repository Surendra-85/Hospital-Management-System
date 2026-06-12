import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { 
  Users, Activity, CreditCard, Bed, ShieldAlert, Pill, 
  Plus, Edit2, Check, ArrowRight, Truck, Trash2, ShieldCheck, Stethoscope
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';

const COLORS = ['#0EA5E9', '#2563EB', '#14B8A6', '#22C55E', '#F59E0B', '#EF4444'];

const AdminDashboard = () => {
  const token = localStorage.getItem('medicare_token');

  // Stats State
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);

  // Active Tab determined by search parameters tab value
  const [activeTab, setActiveTab] = useState('overview');

  // Resources state
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [beds, setBeds] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [bills, setBills] = useState([]);

  // Form Modals states
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [newDocName, setNewDocName] = useState('');
  const [newDocEmail, setNewDocEmail] = useState('');
  const [newDocPhone, setNewDocPhone] = useState('');
  const [newDocSpecialty, setNewDocSpecialty] = useState('General Physician');
  const [newDocDept, setNewDocDept] = useState('Emergency Care');
  const [newDocFee, setNewDocFee] = useState(500);

  // Ambulance form
  const [pickupLoc, setPickupLoc] = useState('');
  const [dispatchResult, setDispatchResult] = useState(null);

  useEffect(() => {
    // Fetch tab from search params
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
      
      // Load stats & charts always
      const statsRes = await axios.get('/api/admin/stats', { headers });
      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
        setCharts(statsRes.data.charts);
      }

      // Load active tab details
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

  const handleAddDoctorSubmit = async (e) => {
    e.preventDefault();
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.post('/api/auth/register', {
        name: newDocName,
        email: newDocEmail,
        password: 'password123', // Default
        phone: newDocPhone,
        role: 'doctor',
        additionalData: {
          specialty: newDocSpecialty,
          qualification: 'MBBS, MD',
          experience: 8,
          fee: Number(newDocFee),
          roomNumber: `OPD-${Math.floor(100 + Math.random() * 900)}`,
          department: newDocDept,
        }
      }, { headers });

      if (res.data.success) {
        setShowAddDoctor(false);
        setNewDocName('');
        setNewDocEmail('');
        setNewDocPhone('');
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDispatchAmbulanceSubmit = async (e) => {
    e.preventDefault();
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.post('/api/emergency/ambulance/dispatch', {
        pickupLocation: pickupLoc,
        emergencyType: 'Trauma Code Red'
      }, { headers });
      
      if (res.data.success) {
        setDispatchResult(res.data.dispatchDetails);
        setPickupLoc('');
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

  if (loading && !stats) {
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
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">Administrative Hub</h1>
            <p className="text-xs text-slate-400">Enterprise resource logs and medical analytics panel.</p>
          </div>
          <span className="text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 px-3 py-1.5 rounded-xl border border-emerald-200/30">
            📊 HIPAA Secure Audit Active
          </span>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-8">
            {/* Grid Counters */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="glass-card p-5 border border-slate-200/40 dark:border-slate-800/60 flex items-center gap-4">
                <div className="bg-sky-50 dark:bg-sky-955/20 p-3 rounded-2xl text-primary"><Users className="w-6 h-6" /></div>
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Total Patients</div>
                  <div className="text-2xl font-bold dark:text-white">{stats.totalPatients}</div>
                </div>
              </div>

              <div className="glass-card p-5 border border-slate-200/40 dark:border-slate-800/60 flex items-center gap-4">
                <div className="bg-indigo-50 dark:bg-indigo-955/20 p-3 rounded-2xl text-indigo-500"><Stethoscope className="w-6 h-6" /></div>
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Total Doctors</div>
                  <div className="text-2xl font-bold dark:text-white">{stats.totalDoctors}</div>
                </div>
              </div>

              <div className="glass-card p-5 border border-slate-200/40 dark:border-slate-800/60 flex items-center gap-4">
                <div className="bg-emerald-50 dark:bg-emerald-955/20 p-3 rounded-2xl text-emerald-500"><Bed className="w-6 h-6" /></div>
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Beds Occupancy</div>
                  <div className="text-2xl font-bold dark:text-white">{stats.bedOccupancy}</div>
                </div>
              </div>

              <div className="glass-card p-5 border border-slate-200/40 dark:border-slate-800/60 flex items-center gap-4">
                <div className="bg-teal-50 dark:bg-teal-955/20 p-3 rounded-2xl text-teal-600"><CreditCard className="w-6 h-6" /></div>
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Total Revenue</div>
                  <div className="text-2xl font-bold dark:text-white">₹{stats.totalRevenue?.toLocaleString()}</div>
                </div>
              </div>
            </div>

            {/* Charts Panel */}
            {charts && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Revenue Line Chart */}
                <div className="lg:col-span-2 glass-card p-6 border border-slate-200/40 dark:border-slate-800/60 space-y-4">
                  <h3 className="text-xs font-bold text-slate-400 uppercase">Revenue Analytics (INR)</h3>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={charts.revenueAnalytics}>
                        <defs>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" className="dark:hidden" />
                        <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" className="hidden dark:block" />
                        <XAxis dataKey="month" stroke="#94A3B8" fontSize={10} />
                        <YAxis stroke="#94A3B8" fontSize={10} />
                        <Tooltip />
                        <Area type="monotone" dataKey="revenue" stroke="#0EA5E9" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Patient Category Pie Chart */}
                <div className="glass-card p-6 border border-slate-200/40 dark:border-slate-800/60 flex flex-col justify-between">
                  <h3 className="text-xs font-bold text-slate-400 uppercase mb-4">Department Clinic Inflow</h3>
                  <div className="h-56 relative flex justify-center items-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={charts.patientAnalytics}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {charts.patientAnalytics.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center mt-2">
                    {charts.patientAnalytics.map((dept, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1 text-[10px] text-slate-500 font-semibold px-2 py-0.5 bg-slate-50 dark:bg-slate-950 rounded-md border border-slate-100 dark:border-slate-800">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                        {dept.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Doctors Directory */}
        {activeTab === 'doctors' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-md font-bold text-slate-900 dark:text-white uppercase tracking-tight">Active Medical Specialists</h2>
              <button 
                onClick={() => setShowAddDoctor(!showAddDoctor)} 
                className="btn-primary py-2 px-4 text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Specialist
              </button>
            </div>

            {/* Add Doctor form */}
            {showAddDoctor && (
              <form onSubmit={handleAddDoctorSubmit} className="glass-card p-6 border border-primary/20 dark:border-primary/40 grid grid-cols-1 sm:grid-cols-3 gap-6 animate-in slide-in-from-top duration-300">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Specialist Name</label>
                  <input type="text" required placeholder="E.g., Dr. Gregory House" value={newDocName} onChange={(e) => setNewDocName(e.target.value)} className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-primary text-slate-900 dark:text-white" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Email</label>
                  <input type="email" required placeholder="house@medicare.com" value={newDocEmail} onChange={(e) => setNewDocEmail(e.target.value)} className="bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-primary text-slate-900 dark:text-white" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Phone</label>
                  <input type="text" required placeholder="+91 XXXXX XXXXX" value={newDocPhone} onChange={(e) => setNewDocPhone(e.target.value)} className="bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-primary text-slate-900 dark:text-white" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Specialization Specialty</label>
                  <input type="text" required placeholder="Cardiologist consultant" value={newDocSpecialty} onChange={(e) => setNewDocSpecialty(e.target.value)} className="bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-primary text-slate-900 dark:text-white" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Department</label>
                  <select value={newDocDept} onChange={(e) => setNewDocDept(e.target.value)} className="bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none dark:text-white">
                    <option value="Cardiology">Cardiology</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Pediatrics">Pediatrics</option>
                    <option value="Orthopedics">Orthopedics</option>
                    <option value="General OPD">General OPD</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Consult Fee</label>
                  <input type="number" required value={newDocFee} onChange={(e) => setNewDocFee(e.target.value)} className="bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-primary text-slate-900 dark:text-white" />
                </div>
                <div className="sm:col-span-3 flex justify-end gap-3 pt-3">
                  <button type="button" onClick={() => setShowAddDoctor(false)} className="btn-secondary py-2">Cancel</button>
                  <button type="submit" className="btn-primary py-2 px-6">Save Doctor Profile</button>
                </div>
              </form>
            )}

            {/* Doctors list table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                    <th className="p-4">Doctor</th>
                    <th className="p-4">Department / Specialty</th>
                    <th className="p-4">Room No.</th>
                    <th className="p-4">OPD Fee</th>
                    <th className="p-4">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                  {doctors.map(doc => (
                    <tr key={doc._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40 text-slate-700 dark:text-slate-200">
                      <td className="p-4">
                        <div className="font-semibold text-slate-900 dark:text-white">{doc.name}</div>
                        <div className="text-[10px] text-slate-400">{doc.email}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-300">{doc.department}</div>
                        <div className="text-[10px] text-slate-450">{doc.specialty}</div>
                      </td>
                      <td className="p-4 font-mono font-bold text-[11px]">{doc.roomNumber}</td>
                      <td className="p-4 font-semibold">₹{doc.fee}</td>
                      <td className="p-4">⭐ {doc.ratings}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Patients Registry */}
        {activeTab === 'patients' && (
          <div className="space-y-6">
            <h2 className="text-md font-bold text-slate-900 dark:text-white uppercase tracking-tight">Central Patient Registry</h2>
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                    <th className="p-4">Patient Details</th>
                    <th className="p-4">Date of Birth / Gender</th>
                    <th className="p-4">Blood Group</th>
                    <th className="p-4">Allergies</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                  {patients.map(p => (
                    <tr key={p._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40 text-slate-700 dark:text-slate-200">
                      <td className="p-4">
                        <div className="font-semibold text-slate-900 dark:text-white">{p.name}</div>
                        <div className="text-[10px] text-slate-400">{p.phone}</div>
                      </td>
                      <td className="p-4">
                        <div>{p.dateOfBirth}</div>
                        <div className="text-[10px] text-slate-400 font-semibold">{p.gender}</div>
                      </td>
                      <td className="p-4 font-bold text-primary">{p.bloodGroup}</td>
                      <td className="p-4">
                        {p.allergies.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {p.allergies.map((alg, i) => (
                              <span key={i} className="text-[9px] font-bold bg-rose-50 dark:bg-rose-955/35 text-rose-500 px-1.5 py-0.5 rounded">
                                {alg}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[10px]">None Reported</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Bed Allocations */}
        {activeTab === 'beds' && (
          <div className="space-y-6">
            <h2 className="text-md font-bold text-slate-900 dark:text-white uppercase tracking-tight">Active Bed Inventory</h2>
            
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
                        <div className="text-[9px] text-slate-400 uppercase font-bold">Occupied by:</div>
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
                    <div className="text-[10px] text-slate-400 italic mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                      Ready for allocation
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Pharmacy Inventory */}
        {activeTab === 'pharmacy' && (
          <div className="space-y-6">
            <h2 className="text-md font-bold text-slate-900 dark:text-white uppercase tracking-tight">Pharmacy Stock Ledger</h2>
            
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                    <th className="p-4">Medicine Name</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Expiry Date</th>
                    <th className="p-4">Shelf location</th>
                    <th className="p-4">Stock level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                  {medicines.map(med => (
                    <tr key={med._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40 text-slate-700 dark:text-slate-200">
                      <td className="p-4">
                        <div className="font-semibold text-slate-900 dark:text-white">{med.name}</div>
                        <div className="text-[10px] text-slate-400 italic">Generic: {med.genericName}</div>
                      </td>
                      <td className="p-4">{med.category}</td>
                      <td className="p-4 font-mono font-semibold">{med.expiryDate}</td>
                      <td className="p-4 font-mono text-primary font-bold">{med.shelfLocation}</td>
                      <td className="p-4">
                        <span className={`inline-block font-semibold px-2 py-0.5 rounded text-[10px] ${
                          med.stock < 10 
                            ? 'bg-rose-50 dark:bg-rose-955/30 text-rose-500 font-bold' 
                            : 'bg-emerald-50 dark:bg-emerald-955/30 text-emerald-600 font-semibold'
                        }`}>
                          {med.stock} Units left
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 6: Billing Logs */}
        {activeTab === 'billing' && (
          <div className="space-y-6">
            <h2 className="text-md font-bold text-slate-900 dark:text-white uppercase tracking-tight">Audit Invoices Ledger</h2>
            
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                    <th className="p-4">Invoice No.</th>
                    <th className="p-4">Patient</th>
                    <th className="p-4">Method</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                  {bills.map(bill => (
                    <tr key={bill._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40 text-slate-700 dark:text-slate-200">
                      <td className="p-4 font-mono font-bold">{bill.invoiceNumber}</td>
                      <td className="p-4 font-semibold text-slate-900 dark:text-white">{bill.patientName}</td>
                      <td className="p-4 font-mono text-[10px] text-slate-400">{bill.paymentMethod}</td>
                      <td className="p-4 font-semibold">₹{bill.total?.toLocaleString()}</td>
                      <td className="p-4">
                        <span className={`inline-block font-bold px-2 py-0.5 rounded-full text-[9px] ${
                          bill.paymentStatus === 'paid' 
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' 
                            : 'bg-rose-50 dark:bg-rose-955/40 text-rose-500 dark:text-rose-400'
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
        )}

        {/* Tab 7: Emergency command center */}
        {activeTab === 'emergency' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Dispatch panel */}
            <form onSubmit={handleDispatchAmbulanceSubmit} className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-3xl p-6 space-y-6 shadow-sm">
              <h3 className="font-bold text-slate-900 dark:text-white text-md flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-500" />
                Dispatch Ambulance Trauma Unit
              </h3>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500">Pickup Location Coordinate</label>
                <input 
                  type="text" required placeholder="E.g., Highway Plaza Road, kilometer 44" value={pickupLoc} onChange={(e) => setPickupLoc(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none focus:border-rose-500 text-slate-900 dark:text-white"
                />
              </div>

              <button type="submit" className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2">
                <Truck className="w-4.5 h-4.5" /> Dispatch Emergency Vehicle
              </button>
            </form>

            {/* Live tracking logs */}
            <div className="lg:col-span-7">
              {dispatchResult ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-5 shadow-sm">
                  <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                    <span className="text-xs font-bold text-slate-400 uppercase">Dispatch status</span>
                    <span className="text-xs font-bold text-rose-500 flex items-center gap-1">
                      🚨 {dispatchResult.status}
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between border-b border-slate-50 dark:border-slate-950 pb-2">
                      <span className="text-slate-450">Alert ID:</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{dispatchResult.alertId}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-50 dark:border-slate-950 pb-2">
                      <span className="text-slate-450">Trauma Case:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{dispatchResult.emergencyType}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-50 dark:border-slate-950 pb-2">
                      <span className="text-slate-450">Pickup Coordinate:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{dispatchResult.pickupLocation}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-50 dark:border-slate-950 pb-2">
                      <span className="text-slate-450">Ambulance Team:</span>
                      <div>
                        <div className="font-semibold text-slate-800 dark:text-slate-200 text-right">{dispatchResult.driverName}</div>
                        <div className="text-[10px] text-slate-400 text-right">{dispatchResult.driverPhone}</div>
                      </div>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-slate-450">Estimated Arrival:</span>
                      <span className="font-bold text-emerald-500">{dispatchResult.etaMinutes} mins</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-64 rounded-3xl bg-slate-100/40 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center p-6">
                  <Truck className="w-10 h-10 text-slate-400 mb-2" />
                  <div className="text-sm font-bold text-slate-500">Live Ambulance Tracking</div>
                  <p className="text-xs text-slate-400 max-w-xs mt-1">Submit dispatch details on the left console to simulate live emergency tracking.</p>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
