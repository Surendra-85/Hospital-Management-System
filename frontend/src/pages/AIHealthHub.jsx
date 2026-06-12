import React, { useState } from 'react';
import axios from 'axios';
import { 
  Sparkles, BrainCircuit, Activity, Heart, ShieldCheck, 
  User, Plus, Search, Check, FileText, ChevronRight 
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';

const SAMPLE_SYMPTOMS = [
  'Chest pain', 'Shortness of breath', 'Palpitations', 'Migraine',
  'Severe headache', 'Numbness', 'Joint pain', 'Backache',
  'Child fever', 'Skin rash', 'Toothache'
];

const AIHealthHub = () => {
  const token = localStorage.getItem('medicare_token');

  // Active Tab
  const [activeTab, setActiveTab] = useState('symptoms');

  // Tab 1: Symptom Checker
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [symptomInput, setSymptomInput] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Tab 2: Health Risk Calculator
  const [riskAge, setRiskAge] = useState(40);
  const [riskSystolic, setRiskSystolic] = useState(120);
  const [riskDiastolic, setRiskDiastolic] = useState(80);
  const [riskGlucose, setRiskGlucose] = useState(95);
  const [riskBMI, setRiskBMI] = useState(24);
  const [riskSmoker, setRiskSmoker] = useState('no');
  const [riskResult, setRiskResult] = useState(null);
  const [riskLoading, setRiskLoading] = useState(false);

  // Tab 3: Lab Report Translator
  const [reportContent, setReportContent] = useState('');
  const [reportResult, setReportResult] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);

  // Toggle Symptom
  const handleToggleSymptom = (sym) => {
    if (selectedSymptoms.includes(sym)) {
      setSelectedSymptoms(selectedSymptoms.filter(s => s !== sym));
    } else {
      setSelectedSymptoms([...selectedSymptoms, sym]);
    }
  };

  const handleAddCustomSymptom = (e) => {
    e.preventDefault();
    if (symptomInput.trim() && !selectedSymptoms.includes(symptomInput.trim())) {
      setSelectedSymptoms([...selectedSymptoms, symptomInput.trim()]);
      setSymptomInput('');
    }
  };

  // Submit Symptom Checker
  const handleSubmitSymptoms = async () => {
    if (selectedSymptoms.length === 0) return;
    setAiLoading(true);
    try {
      const res = await axios.post('/api/ai/symptom-check', { symptoms: selectedSymptoms });
      if (res.data.success) {
        setAiAnalysis(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  // Submit Health Risk
  const handleCalculateRisk = async (e) => {
    e.preventDefault();
    setRiskLoading(true);
    try {
      const res = await axios.post('/api/ai/health-risk', {
        age: Number(riskAge),
        systolicBP: Number(riskSystolic),
        diastolicBP: Number(riskDiastolic),
        glucoseLevel: Number(riskGlucose),
        bmi: Number(riskBMI),
        smoker: riskSmoker === 'yes'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setRiskResult(res.data.assessment);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRiskLoading(false);
    }
  };

  // Submit Lab Report Translator
  const handleTranslateReport = async (e) => {
    e.preventDefault();
    if (!reportContent.trim()) return;
    setReportLoading(true);
    try {
      const res = await axios.post('/api/ai/analyze-report', { reportText: reportContent }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setReportResult(res.data.analysis);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setReportLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-12">
        {/* Banner */}
        <div className="p-8 rounded-3xl bg-medical-gradient text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-[80px]"></div>
          <div className="space-y-2 relative">
            <div className="flex items-center gap-2 text-xs bg-white/10 w-fit px-3 py-1 rounded-full font-bold">
              <Sparkles className="w-4 h-4" />
              MediCare Clinical AI Hub
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">AI Health Assistant</h1>
            <p className="text-sm opacity-90 max-w-xl">
              Check symptoms, estimate health risk factors, and translate complex laboratory parameters using our clinical logic model.
            </p>
          </div>
          <div className="flex bg-white/10 p-1.5 rounded-2xl gap-2 backdrop-blur-md">
            <button 
              onClick={() => setActiveTab('symptoms')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'symptoms' ? 'bg-white text-slate-900 shadow-md' : 'text-white hover:bg-white/5'
              }`}
            >
              Symptom Checker
            </button>
            <button 
              onClick={() => setActiveTab('risks')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'risks' ? 'bg-white text-slate-900 shadow-md' : 'text-white hover:bg-white/5'
              }`}
            >
              Risk Profiler
            </button>
            <button 
              onClick={() => setActiveTab('reports')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'reports' ? 'bg-white text-slate-900 shadow-md' : 'text-white hover:bg-white/5'
              }`}
            >
              Report Analyzer
            </button>
          </div>
        </div>

        {/* Tab 1: Symptom Checker */}
        {activeTab === 'symptoms' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Input Selection Side */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-3xl p-6 space-y-6 shadow-sm">
              <h3 className="font-bold text-slate-900 dark:text-white text-md flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-primary" />
                Step 1: Choose Symptoms
              </h3>

              {/* Sample pill list */}
              <div className="flex flex-wrap gap-2">
                {SAMPLE_SYMPTOMS.map((sym, idx) => {
                  const isSelected = selectedSymptoms.includes(sym);
                  return (
                    <button
                      key={idx}
                      onClick={() => handleToggleSymptom(sym)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 border transition-all ${
                        isSelected 
                          ? 'bg-primary border-primary text-white shadow-sm' 
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-primary/50'
                      }`}
                    >
                      {isSelected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      {sym}
                    </button>
                  );
                })}
              </div>

              {/* Custom symptom input */}
              <form onSubmit={handleAddCustomSymptom} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Other symptom (e.g. fever)..."
                  value={symptomInput}
                  onChange={(e) => setSymptomInput(e.target.value)}
                  className="flex-1 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-800 dark:text-white"
                />
                <button type="submit" className="bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-xs font-bold">
                  Add
                </button>
              </form>

              {/* Submit Trigger */}
              <button
                onClick={handleSubmitSymptoms}
                disabled={selectedSymptoms.length === 0 || aiLoading}
                className="w-full btn-primary py-3 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {aiLoading ? 'Running Diagnosis...' : 'Analyze Symptoms'}
              </button>
            </div>

            {/* Results Side */}
            <div className="lg:col-span-7 space-y-6">
              {aiAnalysis ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-sm">
                  <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
                    <span className="text-xs font-bold text-slate-400 uppercase">Analysis Results</span>
                    <span className="text-xs bg-rose-50 dark:bg-rose-955/30 text-rose-500 px-2 py-0.5 rounded-md font-bold">
                      Risk: {aiAnalysis.analysis.overallRiskLevel}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs text-slate-400 font-bold uppercase">Detected Specialty</div>
                    <div className="text-lg font-bold text-slate-900 dark:text-white">
                      {aiAnalysis.analysis.detectedDepartment} Department
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="text-xs text-slate-400 font-bold uppercase">Predicted Pathologies</div>
                    <div className="space-y-3">
                      {aiAnalysis.analysis.predictedDiseases.map((dis, idx) => (
                        <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                          <div className="flex justify-between font-bold text-xs text-slate-900 dark:text-white">
                            <span>{dis.name}</span>
                            <span className="text-primary">{dis.probability} Probability</span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1">{dis.details}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Doctor recommendation */}
                  <div className="space-y-3">
                    <div className="text-xs text-slate-400 font-bold uppercase">Recommended Doctors In Our Network</div>
                    {aiAnalysis.recommendedDoctors.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {aiAnalysis.recommendedDoctors.map((doc, idx) => (
                          <div key={idx} className="p-4 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col justify-between">
                            <div>
                              <div className="text-xs font-bold text-slate-900 dark:text-white">{doc.name}</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">{doc.specialty}</div>
                            </div>
                            <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                              <span className="text-[10px] text-slate-400 font-semibold">OPD: ₹{doc.fee}</span>
                              <a href="#book-form" className="text-[10px] text-primary font-bold hover:underline flex items-center">
                                Book Now <ChevronRight className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">No specific doctor matching this specialty is seeded yet. Please consult General OPD.</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-64 rounded-3xl bg-slate-100/40 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center p-6">
                  <BrainCircuit className="w-10 h-10 text-slate-400 mb-2" />
                  <div className="text-sm font-bold text-slate-500">Awaiting symptoms payload</div>
                  <p className="text-xs text-slate-400 max-w-xs mt-1">Select symptoms on the left panel and click Analyze to view diagnostic outputs.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Health Risk Calculator */}
        {activeTab === 'risks' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Input Side */}
            <form onSubmit={handleCalculateRisk} className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-3xl p-6 space-y-5 shadow-sm">
              <h3 className="font-bold text-slate-900 dark:text-white text-md flex items-center gap-2">
                <Heart className="w-5 h-5 text-rose-500" />
                Vitals Metrics
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Patient Age</label>
                  <input
                    type="number" required value={riskAge} onChange={(e) => setRiskAge(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none dark:text-white"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">BMI Score</label>
                  <input
                    type="number" required value={riskBMI} onChange={(e) => setRiskBMI(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none dark:text-white"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Systolic BP</label>
                  <input
                    type="number" required value={riskSystolic} onChange={(e) => setRiskSystolic(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none dark:text-white"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Diastolic BP</label>
                  <input
                    type="number" required value={riskDiastolic} onChange={(e) => setRiskDiastolic(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs outline-none dark:text-white"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Glucose Level (mg/dL)</label>
                <input
                  type="number" required value={riskGlucose} onChange={(e) => setRiskGlucose(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none dark:text-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Do you smoke cigarettes?</label>
                <select
                  value={riskSmoker} onChange={(e) => setRiskSmoker(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none dark:text-white"
                >
                  <option value="no">No, never</option>
                  <option value="yes">Yes, actively</option>
                </select>
              </div>

              {!token ? (
                <div className="text-[10px] text-rose-500 font-semibold text-center bg-rose-50 dark:bg-rose-955/20 p-2.5 rounded-lg border border-rose-100 dark:border-rose-900/30">
                  🔒 Sign in to unlock advanced risk profiling.
                </div>
              ) : (
                <button type="submit" disabled={riskLoading} className="w-full btn-primary py-3">
                  {riskLoading ? 'Calculating Risks...' : 'Compute Risk Score'}
                </button>
              )}
            </form>

            {/* Results Side */}
            <div className="lg:col-span-7">
              {riskResult ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-sm">
                  <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
                    <span className="text-xs font-bold text-slate-400 uppercase">Cardiology & Metabolic Risk Ratings</span>
                    <span className="text-xs font-bold bg-sky-50 dark:bg-sky-955/30 text-primary px-2.5 py-0.5 rounded-md">
                      {riskResult.riskLevel}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="p-5 bg-rose-50/50 dark:bg-rose-955/10 rounded-2xl border border-rose-100 dark:border-rose-900/20 text-center">
                      <div className="text-3xl font-extrabold text-rose-500">{riskResult.cardiovascularRisk}</div>
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-350 mt-1">Cardiovascular Risk</div>
                      <p className="text-[10px] text-slate-400 mt-1">Likelihood of arterial/heart issues in 10 yrs.</p>
                    </div>

                    <div className="p-5 bg-amber-50/50 dark:bg-amber-955/10 rounded-2xl border border-amber-100 dark:border-amber-900/20 text-center">
                      <div className="text-3xl font-extrabold text-amber-500">{riskResult.diabetesRisk}</div>
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-350 mt-1">Diabetes Risk Index</div>
                      <p className="text-[10px] text-slate-400 mt-1">Likelihood of metabolic prediabetic signs.</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="text-xs font-bold text-slate-400 uppercase">AI Recommendation Protocol</div>
                    <ul className="space-y-2 text-xs text-slate-650 dark:text-slate-350">
                      {riskResult.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex gap-2 items-start bg-slate-50 dark:bg-slate-950 p-3 rounded-xl">
                          <ShieldCheck className="w-4.5 h-4.5 text-primary shrink-0" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="h-64 rounded-3xl bg-slate-100/40 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center p-6">
                  <Activity className="w-10 h-10 text-slate-400 mb-2" />
                  <div className="text-sm font-bold text-slate-500">Awaiting clinical details</div>
                  <p className="text-xs text-slate-400 max-w-xs mt-1">Fill the clinical indicators on the left and trigger risk computation.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Lab Report Translator */}
        {activeTab === 'reports' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Input Side */}
            <form onSubmit={handleTranslateReport} className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm">
              <h3 className="font-bold text-slate-900 dark:text-white text-md flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Report Panel
              </h3>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-450 uppercase">Paste Lab Test values</label>
                <textarea
                  required
                  rows={6}
                  placeholder="Paste parameters here. Example: Hemoglobin 10.2 g/dL, LDL 162 mg/dL, Fasting glucose 108 mg/dL..."
                  value={reportContent}
                  onChange={(e) => setReportContent(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none focus:border-primary text-slate-800 dark:text-white"
                />
              </div>

              {!token ? (
                <div className="text-[10px] text-rose-500 font-semibold text-center bg-rose-50 dark:bg-rose-955/20 p-2.5 rounded-lg border border-rose-100 dark:border-rose-900/30">
                  🔒 Sign in to unlock advanced medical report analysis.
                </div>
              ) : (
                <button type="submit" disabled={reportLoading} className="w-full btn-primary py-3">
                  {reportLoading ? 'Analyzing Parameters...' : 'Translate Clinical Values'}
                </button>
              )}
            </form>

            {/* Results Side */}
            <div className="lg:col-span-7">
              {reportResult ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-sm">
                  <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
                    <span className="text-xs font-bold text-slate-400 uppercase">AI Parameter Translation</span>
                    <span className="text-xs font-bold text-slate-400 uppercase">HIPAA Compliant Checks</span>
                  </div>

                  <div className="space-y-4">
                    {reportResult.insights.map((ins, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                        <div className="text-xs font-bold text-slate-900 dark:text-white">{ins.parameter}</div>
                        <div className="text-[11px] text-primary mt-0.5 font-semibold">{ins.finding}</div>
                        <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">{ins.interpretation}</p>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 bg-sky-50 dark:bg-sky-955/20 border border-sky-100 dark:border-sky-900/25 rounded-2xl">
                    <div className="text-[10px] font-bold text-primary uppercase">Specialist Suggestion Protocol</div>
                    <p className="text-xs text-slate-750 dark:text-slate-300 mt-1 leading-relaxed">{reportResult.recommendation}</p>
                  </div>
                </div>
              ) : (
                <div className="h-64 rounded-3xl bg-slate-100/40 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center p-6">
                  <FileText className="w-10 h-10 text-slate-400 mb-2" />
                  <div className="text-sm font-bold text-slate-500">Awaiting parameters data</div>
                  <p className="text-xs text-slate-400 max-w-xs mt-1">Paste laboratory metrics on the left panel and hit Translate.</p>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AIHealthHub;
