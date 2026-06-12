import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { Activity } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';

// Import sub-components
import PatientOverview from '../components/patient/PatientOverview.jsx';
import PatientPrescriptions from '../components/patient/PatientPrescriptions.jsx';
import PatientLabReports from '../components/patient/PatientLabReports.jsx';
import PatientBills from '../components/patient/PatientBills.jsx';

const PatientDashboard = () => {
  const token = localStorage.getItem('medicare_token');
  const { user } = useSelector(state => state.auth);

  const [activeTab, setActiveTab] = useState('overview');
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [bills, setBills] = useState([]);
  const [patientDetails, setPatientDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab') || 'overview';
    setActiveTab(tab);
  }, [window.location.search]);

  useEffect(() => {
    fetchPatientData();
  }, [activeTab]);

  const fetchPatientData = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      if (!patientDetails) {
        const meRes = await axios.get('/api/auth/me', { headers });
        setPatientDetails(meRes.data.user.profileData);
      }

      if (activeTab === 'overview') {
        const apptRes = await axios.get('/api/appointments', { headers });
        setAppointments(apptRes.data.data);
      } else if (activeTab === 'prescriptions') {
        const profileRes = await axios.get(`/api/patients/${user.profileData?._id || user._id}`, { headers });
        setPrescriptions(profileRes.data.data.medicalHistory.prescriptions);
      } else if (activeTab === 'lab') {
        const labRes = await axios.get('/api/lab', { headers });
        setLabReports(labRes.data.data);
      } else if (activeTab === 'bills') {
        const billRes = await axios.get('/api/billing', { headers });
        setBills(billRes.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePayBill = async (billId) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.patch(`/api/billing/${billId}/pay`, {
        paymentMethod: 'Credit Card',
        transactionId: `TXN-DEMO-${Math.floor(100000 + Math.random() * 900000)}`
      }, { headers });
      fetchPatientData();
    } catch (err) {
      console.error(err);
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
      <div className="space-y-8 animate-in fade-in duration-200">
        
        {/* Banner header */}
        <div className="flex justify-between items-center border-b border-slate-105 dark:border-slate-800 pb-4">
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

        {loading && !patientDetails ? (
          <div className="flex items-center justify-center h-96">
            <Activity className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : (
          <>
            {activeTab === 'overview' && <PatientOverview appointments={appointments} />}
            {activeTab === 'prescriptions' && <PatientPrescriptions prescriptions={prescriptions} />}
            {activeTab === 'lab' && <PatientLabReports labReports={labReports} />}
            {activeTab === 'bills' && <PatientBills bills={bills} onPayBill={handlePayBill} onPrintReceipt={handlePrintReceipt} />}
          </>
        )}

      </div>
    </DashboardLayout>
  );
};

export default PatientDashboard;
