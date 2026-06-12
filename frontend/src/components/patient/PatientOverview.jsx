import React from 'react';
import { Sparkles, FileText, Calendar } from 'lucide-react';

const PatientOverview = ({ appointments }) => {
  const activeQueue = appointments.filter(a => a.status === 'confirmed' || a.status === 'pending');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-200">
      
      {/* Appointments queue */}
      <div className="lg:col-span-2 space-y-6">
        <h3 className="text-xs font-bold text-slate-400 uppercase">My Upcoming Consultations</h3>
        {activeQueue.length > 0 ? (
          <div className="space-y-4">
            {activeQueue.slice(0, 3).map((appt) => (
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
  );
};

export default PatientOverview;
