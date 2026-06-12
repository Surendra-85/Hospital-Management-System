import React, { useState } from 'react';
import { Bed } from 'lucide-react';

const ReceptionBeds = ({ beds, patients, onAllocateBed, onReleaseBed }) => {
  const [allocatingBed, setAllocatingBed] = useState(null);
  const [patientId, setPatientId] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!patientId) return;
    onAllocateBed(allocatingBed._id, patientId);
    setAllocatingBed(null);
    setPatientId('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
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
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-205 truncate">{bed.allocatedPatientName}</div>
                </div>
                <button 
                  onClick={() => onReleaseBed(bed._id)}
                  className="text-[10px] font-bold text-rose-500 hover:underline shrink-0"
                >
                  Release
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setAllocatingBed(bed)}
                className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-left text-xs text-primary font-bold hover:underline"
              >
                Allocate Bed
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Allocate Bed Modal */}
      {allocatingBed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setAllocatingBed(null)} />
          <form onSubmit={handleSubmit} className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xl animate-in zoom-in-95 duration-200">
            <h3 className="font-bold text-slate-900 dark:text-white text-md flex items-center gap-1.5">
              <Bed className="w-5 h-5 text-primary" /> Allocate Wards Bed
            </h3>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Select Admitting Patient</label>
              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none dark:text-white"
              >
                <option value="">-- Choose Patient --</option>
                {patients.map(p => (
                  <option key={p._id} value={p.userId}>{p.name} ({p.phone})</option>
                ))}
              </select>
            </div>

            <div className="flex gap-3 justify-end pt-3">
              <button type="button" onClick={() => setAllocatingBed(null)} className="btn-secondary py-2">Cancel</button>
              <button type="submit" className="btn-primary py-2 px-6">Allocate Bed</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ReceptionBeds;
