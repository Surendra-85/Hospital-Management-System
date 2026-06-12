import React from 'react';

const AdminBeds = ({ beds, onReleaseBed }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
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
                  onClick={() => onReleaseBed(bed._id)}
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
  );
};

export default AdminBeds;
