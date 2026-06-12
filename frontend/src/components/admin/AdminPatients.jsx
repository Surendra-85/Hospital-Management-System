import React from 'react';

const AdminPatients = ({ patients }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <h2 className="text-md font-bold text-slate-900 dark:text-white uppercase tracking-tight">Central Patient Registry</h2>
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
              <th className="p-4">Patient Details</th>
              <th className="p-4">Date of Birth / Gender</th>
              <th className="p-4">Blood Group</th>
              <th className="p-4">Allergies</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
            {patients.map(p => (
              <tr key={p._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40 text-slate-700 dark:text-slate-200">
                <td className="p-4">
                  <div className="font-semibold text-slate-900 dark:text-white">{p.name}</div>
                  <div className="text-[10px] text-slate-400">{p.phone}</div>
                </td>
                <td className="p-4">
                  <div>{p.dateOfBirth}</div>
                  <div className="text-[10px] text-slate-400 font-semibold">{p.gender}</div>
                </td>
                <td className="p-4 font-bold text-primary">{p.bloodGroup}</td>
                <td className="p-4">
                  {p.allergies.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {p.allergies.map((alg, i) => (
                        <span key={i} className="text-[9px] font-bold bg-rose-50 dark:bg-rose-955/35 text-rose-500 px-1.5 py-0.5 rounded">
                          {alg}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-slate-400 text-[10px]">None Reported</span>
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

export default AdminPatients;
