import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { 
  User, Calendar, FileText, FlaskConical, CreditCard, 
  Clock, ShieldCheck, Heart, Download, Printer, Plus, 
  MapPin, Sparkles, ChevronRight, Activity 
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';

const PatientDashboard = () => {
  const token = localStorage.getItem('medicare_token');
  const { user } = useSelector(state => state.auth);

  // Tab State
  const [activeTab, setActiveTab] = useState('overview');

  // Resource lists
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [bills, setBills] = useState([]);

  // Profile fields state
  const [patientDetails, setPatientDetails] = useState(null);

  // Checkout modal
  const [activeCheckoutBill, setActiveCheckoutBill] = useState(null);
  const [checkoutCardName, setCheckoutCardName] = useState('');
  const [checkoutCardNo, setCheckoutCardNo] = useState('');
  const [checkoutCardCVV, setCheckoutCardCVV] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab') || 'overview';
    setActiveTab(tab);
  }, [window.location.search]);

  useEffect(() => {
    fetchPatientData();
  }, [activeTab]);

  const fetchPatientData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      // Load user profile details
      if (!patientDetails) {
        const meRes = await axios.get('/api/auth/me', { headers });
        setPatientDetails(meRes.data.user.profileData);
      }

      if (activeTab === 'overview' || activeTab === 'book') {
        const apptRes = await axios.get('/api/appointments', { headers });
        setAppointments(apptRes.data.data);
      }
      
      if (activeTab === 'prescriptions' || activeTab === 'overview') {
        // Fetch prescriptions from patient profile endpoint or specialized path
        const profileRes = await axios.get(`/api/patients/${user.profileData?._id || user._id}`, { headers });
        setPrescriptions(profileRes.data.data.medicalHistory.prescriptions);
      }

      if (activeTab === 'lab' || activeTab === 'overview') {
        const labRes = await axios.get('/api/lab', { headers });
        setLabReports(labRes.data.data);
      }

      if (activeTab === 'bills' || activeTab === 'overview') {
        const billRes = await axios.get('/api/billing', { headers });
        setBills(billRes.data.data);
      }
    } catch (err) {
      console.error('Error loading patient data:', err);
    }
  };

  const handlePayInvoice = async (e) => {
    e.preventDefault();
    setCheckoutLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.patch(`/api/billing/${activeCheckoutBill._id}/pay`, {
        paymentMethod: 'Credit Card',
        transactionId: `TXN-DEMO-${Math.floor(100000 + Math.random() * 900000)}`
      }, { headers });

      if (res.data.success) {
        setActiveCheckoutBill(null);
        setCheckoutCardName('');
        setCheckoutCardNo('');
        setCheckoutCardCVV('');
        fetchPatientData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handlePrintReceipt = (bill) => {
    const printContent = `
      <html>
        <head>
          <title>Invoice - ${bill.invoiceNumber}</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #0f172a; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; }
            .title { font-size: 24px; font-weight: bold; }
            .details { margin: 30px 0; font-size: 14px; line-height: 1.6; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background: #f8fafc; border-bottom: 2px solid #cbd5e1; padding: 12px; text-align: left; font-size: 12px; text-transform: uppercase; font-weight: bold; }
            td { border-bottom: 1px solid #e2e8f0; padding: 12px; font-size: 13px; }
            .totals { float: right; margin-top: 30px; width: 300px; font-size: 14px; }
            .totals-row { display: flex; justify-content: space-between; padding: 8px 0; }
            .total { font-weight: bold; font-size: 16px; border-top: 2px solid #e2e8f0; padding-top: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="title">MediCare Hospital Invoice</div>
              <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Super Speciality Medical Center</div>
            </div>
            <div style="text-align: right;">
              <div style="font-weight: bold;">${bill.invoiceNumber}</div>
              <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Date: ${new Date(bill.createdAt).toLocaleDateString()}</div>
            </div>
          </div>
          <div class="details">
            <strong>Billed to:</strong> ${bill.patientName}<br>
            <strong>Payment Method:</strong> ${bill.paymentMethod}<br>
            <strong>Transaction ID:</strong> ${bill.transactionId || 'N/A'}<br>
            <strong>Status:</strong> ${bill.paymentStatus.toUpperCase()}
          </div>
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${bill.items.map(item => `
                <tr>
                  <td>${item.description}</td>
                  <td>${item.quantity}</td>
                  <td>₹${item.unitPrice}</td>
                  <td>₹${item.total}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="totals">
            <div class="totals-row"><span>Subtotal</span> <span>₹${bill.subtotal}</span></div>
            <div class="totals-row"><span>Tax (18% GST)</span> <span>₹${bill.tax}</span></div>
            <div class="totals-row"><span>Discount</span> <span>-₹${bill.discount}</span></div>
            <div class="totals-row total"><span>Total Amount</span> <span>₹${bill.total}</span></div>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `;
    const win = window.open('', '_blank');
    win.document.write(printContent);
    win.document.close();
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        
        {/* Banner header */}
        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">Patient EHR Console</h1>
            <p className="text-xs text-slate-450">Access medical histories, diagnostic tests and billing logs.</p>
          </div>
          {patientDetails && (
            <div className="flex items-center gap-4 text-xs font-bold text-slate-600 dark:text-slate-400">
              <span className="px-2.5 py-1 bg-sky-50 dark:bg-sky-955/20 text-primary border border-sky-100 dark:border-sky-900/35 rounded-xl">
                Blood Group: {patientDetails.bloodGroup}
              </span>
              {patientDetails.allergies.length > 0 && (
                <span className="px-2.5 py-1 bg-rose-50 dark:bg-rose-955/20 text-rose-500 border border-rose-100 dark:border-rose-900/35 rounded-xl">
                  Allergies: {patientDetails.allergies[0]}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Appointments queue */}
            <div className="lg:col-span-2 space-y-6">
              <h3 className="text-xs font-bold text-slate-400 uppercase">My Upcoming Consultations</h3>
              {appointments.filter(a => a.status === 'confirmed' || a.status === 'pending').length > 0 ? (
                <div className="space-y-4">
                  {appointments.filter(a => a.status === 'confirmed' || a.status === 'pending').slice(0, 3).map((appt) => (
                    <div key={appt._id} className="glass-card p-5 border border-slate-200/40 dark:border-slate-850 flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="font-bold text-sm text-slate-900 dark:text-white">{appt.doctorName}</div>
                        <div className="text-xs text-slate-400 font-semibold uppercase">{appt.department} • {appt.consultationType} consult</div>
                        <p className="text-[10px] text-slate-500 italic mt-1">Symptoms: {appt.symptoms || 'None reported'}</p>
                      </div>

                      <div className="text-right space-y-2">
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200">{appt.date}</div>
                        <div className="text-[10px] text-slate-400 font-semibold">{appt.timeSlot}</div>
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                          appt.status === 'confirmed' 
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' 
                            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
                        }`}>
                          {appt.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-center text-xs text-slate-400">
                  No upcoming appointments booked.
                </div>
              )}
            </div>

            {/* Sidebar quick checks */}
            <div className="space-y-6">
              <h3 className="text-xs font-bold text-slate-400 uppercase">AI Quick Actions</h3>
              <a 
                href="/ai-hub?tab=symptoms" 
                className="block p-5 bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-2xl shadow-sm hover:border-primary/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-sky-50 dark:bg-sky-955/20 p-2.5 rounded-xl text-primary"><Sparkles className="w-5 h-5" /></div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">AI Symptom Checker</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Diagnose and consult instantly.</div>
                  </div>
                </div>
              </a>

              <a 
                href="/ai-hub?tab=reports" 
                className="block p-5 bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-2xl shadow-sm hover:border-primary/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-50 dark:bg-emerald-955/20 p-2.5 rounded-xl text-emerald-500"><FileText className="w-5 h-5" /></div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">Translate Lab Reports</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Understand clinical ranges.</div>
                  </div>
                </div>
              </a>
            </div>

          </div>
        )}

        {/* Tab 2: Book Appointment */}
        {activeTab === 'book' && (
          <div className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
            <h2 className="text-md font-bold text-slate-900 dark:text-white mb-6 uppercase tracking-tight">Book new consultation</h2>
            <p className="text-xs text-slate-400 mb-6">Slots booking is live for telemedicine and in-person OPD clinics. Navigate to the landing page booking section or use this quick tool.</p>
            <a href="/" className="btn-primary inline-block text-xs py-3 px-6">Go to Booking Panel</a>
          </div>
        )}

        {/* Tab 3: Prescriptions */}
        {activeTab === 'prescriptions' && (
          <div className="space-y-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase">Written Prescriptions logs</h3>
            {prescriptions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {prescriptions.map((pres) => (
                  <div key={pres._id} className="glass-card p-6 border border-slate-200/40 dark:border-slate-850 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white">{pres.doctorName}</h4>
                          <span className="text-[9px] font-bold text-primary uppercase">Specialist Practitioner</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-semibold">{new Date(pres.createdAt).toLocaleDateString()}</span>
                      </div>

                      <div className="space-y-1">
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Clinical Diagnosis</div>
                        <p className="text-xs text-slate-800 dark:text-slate-350 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 leading-relaxed">{pres.diagnosis}</p>
                      </div>

                      <div className="space-y-2">
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Prescribed Medicines</div>
                        <div className="space-y-1.5">
                          {pres.medicines.map((med, idx) => (
                            <div key={idx} className="flex justify-between items-center text-xs p-2 bg-slate-50 dark:bg-slate-950/60 rounded-xl">
                              <span className="font-semibold text-slate-900 dark:text-white">{med.name}</span>
                              <span className="text-[10px] font-mono text-slate-500">{med.dosage} • {med.frequency}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 bg-slate-50 dark:bg-slate-900/50 rounded-2xl text-center text-xs text-slate-400 border border-slate-100 dark:border-slate-800">
                No active prescriptions found on your electronic medical record.
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Lab Reports */}
        {activeTab === 'lab' && (
          <div className="space-y-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase">Diagnostic Test Results</h3>
            {labReports.length > 0 ? (
              <div className="space-y-6">
                {labReports.map((report) => (
                  <div key={report._id} className="glass-card p-6 border border-slate-200/40 dark:border-slate-850">
                    <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800/85 pb-4 mb-4">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">{report.testName}</h4>
                        <div className="text-[9px] text-slate-400 font-semibold uppercase">Technician: {report.technicianName || 'Pending Allocation'}</div>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        report.status === 'completed' 
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' 
                          : 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
                      }`}>
                        {report.status.toUpperCase()}
                      </span>
                    </div>

                    {report.status === 'completed' ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          {report.results.map((res, i) => (
                            <div key={i} className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 rounded-xl">
                              <div className="text-[10px] text-slate-400 font-bold uppercase">{res.parameter}</div>
                              <div className="text-sm font-extrabold text-primary mt-1">{res.value}</div>
                              <div className="text-[9px] text-slate-500 mt-1 font-semibold">Ref: {res.referenceRange}</div>
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 italic">Findings: {report.resultSummary}</p>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400 italic">Sample is currently in processing queue. Results will publish shortly.</div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 bg-slate-50 dark:bg-slate-900/50 rounded-2xl text-center text-xs text-slate-400 border border-slate-100 dark:border-slate-800">
                No diagnostic lab tests found on record.
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Invoices */}
        {activeTab === 'bills' && (
          <div className="space-y-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase">Billing Invoices & Receipts</h3>
            {bills.length > 0 ? (
              <div className="space-y-4">
                {bills.map((bill) => (
                  <div key={bill._id} className="glass-card p-5 border border-slate-200/40 dark:border-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="font-mono font-bold text-sm text-slate-900 dark:text-white">{bill.invoiceNumber}</div>
                      <div className="text-xs text-slate-400 font-semibold">{new Date(bill.createdAt).toLocaleDateString()}</div>
                      <div className="flex gap-2 pt-1">
                        {bill.items.map((item, idx) => (
                          <span key={idx} className="inline-block text-[9px] bg-slate-50 dark:bg-slate-950 text-slate-500 px-1.5 py-0.5 rounded border border-slate-100 dark:border-slate-800 font-medium">{item.description}</span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-6 justify-between sm:justify-end">
                      <div className="text-right">
                        <div className="text-sm font-extrabold text-slate-800 dark:text-slate-250">₹{bill.total}</div>
                        <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                          bill.paymentStatus === 'paid' 
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' 
                            : 'bg-rose-50 dark:bg-rose-955/40 text-rose-500 dark:text-rose-400'
                        }`}>
                          {bill.paymentStatus.toUpperCase()}
                        </span>
                      </div>

                      {bill.paymentStatus === 'unpaid' ? (
                        <button 
                          onClick={() => setActiveCheckoutBill(bill)}
                          className="bg-primary text-white font-bold px-4 py-2.5 rounded-xl text-xs hover:opacity-95 shadow active:scale-98 transition-all"
                        >
                          Pay Invoice
                        </button>
                      ) : (
                        <button 
                          onClick={() => handlePrintReceipt(bill)}
                          className="p-2.5 border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl transition-all"
                          title="Print Receipt"
                        >
                          <Printer className="w-4.5 h-4.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 bg-slate-50 dark:bg-slate-900/50 rounded-2xl text-center text-xs text-slate-400 border border-slate-100 dark:border-slate-800">
                No billing statements issued yet.
              </div>
            )}
          </div>
        )}

        {/* Card Checkout Modal */}
        {activeCheckoutBill && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setActiveCheckoutBill(null)} />
            <form onSubmit={handlePayInvoice} className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xl animate-in zoom-in-95 duration-200">
              <h3 className="font-bold text-slate-900 dark:text-white text-md flex items-center gap-1.5">
                <CreditCard className="w-5 h-5 text-primary" />
                Simulated Card Checkout
              </h3>
              
              <div className="space-y-1 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                <div className="text-[9px] text-slate-400 font-bold uppercase">Total Due:</div>
                <div className="text-xl font-black text-slate-900 dark:text-white">₹{activeCheckoutBill.total}</div>
                <div className="text-[9px] text-slate-450">{activeCheckoutBill.invoiceNumber}</div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-450 uppercase">Cardholder Name</label>
                  <input 
                    type="text" required placeholder="John Doe" value={checkoutCardName} onChange={(e) => setCheckoutCardName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-800 dark:text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-450 uppercase">Card Number</label>
                  <input 
                    type="text" required placeholder="4000 1234 5678 9010" value={checkoutCardNo} onChange={(e) => setCheckoutCardNo(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-800 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-450 uppercase">Expiry Date</label>
                    <input type="text" required placeholder="MM/YY" className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none dark:text-white" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-450 uppercase">CVV</label>
                    <input 
                      type="password" required placeholder="•••" value={checkoutCardCVV} onChange={(e) => setCheckoutCardCVV(e.target.value)}
                      className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-3">
                <button type="button" onClick={() => setActiveCheckoutBill(null)} className="btn-secondary py-2">Cancel</button>
                <button type="submit" className="btn-primary py-2 px-6">
                  {checkoutLoading ? 'Processing...' : 'Pay INR'}
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default PatientDashboard;
