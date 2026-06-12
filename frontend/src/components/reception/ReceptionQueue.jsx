import React from 'react';

const ReceptionQueue = ({ appointments, onCheckIn, onCancel }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <h2 className="text-md font-bold text-slate-900 dark:text-white uppercase tracking-tight">Inflow Check-In Queue</h2>
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
              <th className="p-4">Patient Name</th>
              <th className="p-4">Doctor assigned</th>
              <th className="p-4">Schedule date</th>
              <th className="p-4">Status</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs text-slate-705 dark:text-slate-200">
            {appointments.map(appt => (
              <tr key={appt._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40">
                <td className="p-4 font-semibold text-slate-900 dark:text-white">{appt.patientName}</td>
                <td className="p-4 font-semibold text-slate-800 dark:text-slate-350">{appt.doctorName} <span className="text-[10px] text-slate-400 block font-normal">{appt.department}</span></td>
                <td className="p-4">{appt.date} <span className="text-[10px] text-slate-400 block">{appt.timeSlot}</span></td>
                <td className="p-4">
                  <span className={`inline-block font-bold px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider ${
                    appt.status === 'confirmed' || appt.status === 'completed'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                      : appt.status === 'pending'
                        ? 'bg-amber-50 dark:bg-amber-955/40 text-amber-600 dark:text-amber-400'
                        : 'bg-rose-50 dark:bg-rose-955/40 text-rose-500 dark:text-rose-400'
                  }`}>
                    {appt.status}
                  </span>
                </td>
                <td className="p-4 flex gap-2">
                  {appt.status === 'pending' && (
                    <>
                      <button 
                        onClick={() => onCheckIn(appt._id)}
                        className="bg-primary text-white font-bold px-3 py-1.5 rounded-lg text-[10px] shadow active:scale-95 transition-all"
                      >
                        Check-In
                      </button>
                      <button 
                        onClick={() => onCancel(appt._id)}
                        className="text-rose-505 font-bold px-3 py-1.5 hover:bg-rose-50 dark:hover:bg-rose-955/20 rounded-lg text-[10px]"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReceptionQueue;
