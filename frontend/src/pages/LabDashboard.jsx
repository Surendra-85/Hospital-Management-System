import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FlaskConical, Activity, Plus, Check, FileText } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout.jsx';

const LabDashboard = () => {
  const token = localStorage.getItem('medicare_token');

  // Resource list
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Results entry modal
  const [activeReport, setActiveReport] = useState(null);
  const [resultsList, setResultsList] = useState([]);
  const [resultSummary, setResultSummary] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  // Test creation fields (receptionist usually orders, but tech can too)
  const [showAddReport, setShowAddReport] = useState(false);
  const [patientId, setPatientId] = useState('');
  const [patients, setPatients] = useState([]);
  const [testName, setTestName] = useState('Complete Blood Count');

  useEffect(() => {
    fetchLabData();
  }, []);

  const fetchLabData = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.get('/api/lab', { headers });
      setReports(res.data.data);

      const patRes = await axios.get('/api/patients', { headers });
      setPatients(patRes.data.data);
      if (patRes.data.data.length > 0) {
        setPatientId(patRes.data.data[0].userId);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLaunchEntry = (report) => {
    setActiveReport(report);
    // Initialize results parameter input array
    setResultsList(report.results.map(r => ({ parameter: r.parameter, value: '' })));
    setResultSummary('');
  };

  const handleParameterValueChange = (idx, value) => {
    const updated = [...resultsList];
    updated[idx].value = value;
    setResultsList(updated);
  };

  const handleSaveResultsSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.patch(`/api/lab/${activeReport._id}/result`, {
        resultsList,
        resultSummary
      }, { headers });

      if (res.data.success) {
        setActiveReport(null);
        fetchLabData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleCreateTestSubmit = async (e) => {
    e.preventDefault();
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      // Determine sample parameter structures based on test selection
      let parameters = [];
      if (testName === 'Complete Blood Count') {
        parameters = [
          { parameter: 'Hemoglobin (Hb)', referenceRange: '12.0 - 16.0 g/dL' },
          { parameter: 'White Blood Cells (WBC)', referenceRange: '4,000 - 11,000 /mcL' },
          { parameter: 'Platelet Count', referenceRange: '150,000 - 450,000 /mcL' }
        ];
      } else if (testName === 'Lipid Profile') {
        parameters = [
          { parameter: 'Total Cholesterol', referenceRange: '125 - 200 mg/dL' },
          { parameter: 'HDL Cholesterol', referenceRange: '> 40 mg/dL' },
          { parameter: 'LDL Cholesterol', referenceRange: '< 100 mg/dL' }
        ];
      } else {
        parameters = [
          { parameter: 'Fasting Plasma Glucose', referenceRange: '70 - 100 mg/dL' }
        ];
      }

      const res = await axios.post('/api/lab', {
        patientId,
        testName,
        parameters
      }, { headers });

      if (res.data.success) {
        setShowAddReport(false);
        fetchLabData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && reports.length === 0) {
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
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">Diagnostics Laboratory Desk</h1>
            <p className="text-xs text-slate-455">Manage clinical samples, enter checkup values, and publish lab reports.</p>
          </div>
          <button 
            onClick={() => setShowAddReport(!showAddReport)}
            className="btn-primary py-2 px-4 text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Order Lab Test
          </button>
        </div>

        {/* Add report form */}
        {showAddReport && (
          <form onSubmit={handleCreateTestSubmit} className="glass-card p-6 border border-primary/20 grid grid-cols-1 sm:grid-cols-3 gap-6 animate-in slide-in-from-top duration-200">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Select Admitted Patient</label>
              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none dark:text-white"
              >
                {patients.map(p => (
                  <option key={p._id} value={p.userId}>{p.name} ({p.phone})</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Select Diagnostic Test Panel</label>
              <select
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                className="bg-slate-55 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none dark:text-white"
              >
                <option value="Complete Blood Count">Complete Blood Count (CBC)</option>
                <option value="Lipid Profile">Lipid Profile</option>
                <option value="Fasting Blood Glucose">Fasting Blood Glucose</option>
              </select>
            </div>

            <div className="sm:col-span-3 flex justify-end gap-3 pt-3">
              <button type="button" onClick={() => setShowAddReport(false)} className="btn-secondary py-2">Cancel</button>
              <button type="submit" className="btn-primary py-2 px-6">Dispatch Lab Request</button>
            </div>
          </form>
        )}

        {/* Lab report registry */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                <th className="p-4">Report Details</th>
                <th className="p-4">Patient Name</th>
                <th className="p-4">Sample Status</th>
                <th className="p-4">Publish status</th>
                <th className="p-4 text-right">Result values</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs text-slate-700 dark:text-slate-200">
              {reports.map(report => (
                <tr key={report._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40">
                  <td className="p-4 font-semibold text-slate-900 dark:text-white">
                    {report.testName}
                    <div className="text-[9px] text-slate-400">Ref: {report._id.substring(0, 8)}</div>
                  </td>
                  <td className="p-4 font-semibold">{report.patientName}</td>
                  <td className="p-4">
                    <span className="inline-block px-2 py-0.5 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded text-[10px] font-bold">
                      🧪 {report.sampleStatus}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-block font-bold px-2 py-0.5 rounded-full text-[9px] ${
                      report.status === 'completed'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                        : 'bg-amber-50 dark:bg-amber-955/40 text-amber-550 dark:text-amber-400'
                    }`}>
                      {report.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {report.status === 'pending' ? (
                      <button 
                        onClick={() => handleLaunchEntry(report)}
                        className="bg-primary hover:opacity-95 text-white font-bold px-3 py-1.5 rounded-xl text-[10px] shadow active:scale-95 transition-all"
                      >
                        Enter Results
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-semibold italic">Report Published</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Enter Results Modal */}
        {activeReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setActiveReport(null)} />
            <form onSubmit={handleSaveResultsSubmit} className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xl animate-in zoom-in-95 duration-200">
              <h3 className="font-bold text-slate-900 dark:text-white text-md flex items-center gap-1.5">
                <FlaskConical className="w-5 h-5 text-primary" />
                Publish Diagnostics Results
              </h3>

              <div className="space-y-1.5 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                <div className="text-[9px] text-slate-400 font-bold uppercase">Patient:</div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">{activeReport.patientName}</div>
                <div className="text-[10px] text-slate-450">{activeReport.testName}</div>
              </div>

              {/* Dynamic parameters inputs */}
              <div className="space-y-4">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Laboratory Findings Parameters</label>
                
                <div className="space-y-3">
                  {resultsList.map((res, idx) => {
                    const original = activeReport.results[idx];
                    return (
                      <div key={idx} className="flex items-center gap-3 justify-between p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850">
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-slate-800 dark:text-slate-205 truncate">{res.parameter}</div>
                          <div className="text-[9px] text-slate-450">Range: {original.referenceRange}</div>
                        </div>
                        <input 
                          type="text" required placeholder="e.g. 14.2 g/dL" value={res.value} onChange={(e) => handleParameterValueChange(idx, e.target.value)}
                          className="w-32 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs outline-none text-slate-900 dark:text-white font-semibold text-center"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Findings Summary */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Findings Summary</label>
                <input 
                  type="text" required placeholder="E.g., Values within physiological normal range." value={resultSummary} onChange={(e) => setResultSummary(e.target.value)}
                  className="w-full bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-primary text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex gap-3 justify-end pt-3">
                <button type="button" onClick={() => setActiveReport(null)} className="btn-secondary py-2">Cancel</button>
                <button type="submit" disabled={submitLoading} className="btn-primary py-2 px-6">
                  {submitLoading ? 'Publishing...' : 'Publish Report'}
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default LabDashboard;
