import React from 'react';
import { Calendar, Video } from 'lucide-react';

const DoctorQueue = ({ activeQueue, pastHistory, onStartConsult }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in fade-in duration-200">
      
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
                    onClick={() => onStartConsult(appt)}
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
                <span className="inline-block mt-2 px-2 py-0.5 bg-slate-55 dark:bg-slate-950 text-slate-550 rounded font-bold text-[9px] uppercase tracking-wider">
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
  );
};

export default DoctorQueue;
