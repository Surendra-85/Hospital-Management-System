import React from 'react';

const PatientPrescriptions = ({ prescriptions }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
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
                      <div key={idx} className="flex justify-between items-center text-xs p-2 bg-slate-50 dark:bg-slate-955/60 rounded-xl">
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
  );
};

export default PatientPrescriptions;
