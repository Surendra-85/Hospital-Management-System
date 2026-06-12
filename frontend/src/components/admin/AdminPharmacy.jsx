import React from 'react';

const AdminPharmacy = ({ medicines }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <h2 className="text-md font-bold text-slate-900 dark:text-white uppercase tracking-tight">Pharmacy Stock Ledger</h2>
      
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
              <th className="p-4">Medicine Name</th>
              <th className="p-4">Category</th>
              <th className="p-4">Expiry Date</th>
              <th className="p-4">Shelf location</th>
              <th className="p-4">Stock level</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs text-slate-700 dark:text-slate-200">
            {medicines.map(med => (
              <tr key={med._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40">
                <td className="p-4">
                  <div className="font-semibold text-slate-900 dark:text-white">{med.name}</div>
                  <div className="text-[10px] text-slate-400 italic">Generic: {med.genericName}</div>
                </td>
                <td className="p-4">{med.category}</td>
                <td className="p-4 font-mono font-semibold">{med.expiryDate}</td>
                <td className="p-4 font-mono text-primary font-bold">{med.shelfLocation}</td>
                <td className="p-4">
                  <span className={`inline-block font-semibold px-2 py-0.5 rounded text-[10px] ${
                    med.stock < 10 
                      ? 'bg-rose-50 dark:bg-rose-955/30 text-rose-500 font-bold' 
                      : 'bg-emerald-50 dark:bg-emerald-955/30 text-emerald-600 font-semibold'
                  }`}>
                    {med.stock} Units left
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPharmacy;
