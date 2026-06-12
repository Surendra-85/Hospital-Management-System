import React from 'react';

const AdminBilling = ({ bills }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <h2 className="text-md font-bold text-slate-900 dark:text-white uppercase tracking-tight">Audit Invoices Ledger</h2>
      
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
              <th className="p-4">Invoice No.</th>
              <th className="p-4">Patient</th>
              <th className="p-4">Method</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs text-slate-700 dark:text-slate-200">
            {bills.map(bill => (
              <tr key={bill._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40">
                <td className="p-4 font-mono font-bold">{bill.invoiceNumber}</td>
                <td className="p-4 font-semibold text-slate-900 dark:text-white">{bill.patientName}</td>
                <td className="p-4 font-mono text-[10px] text-slate-400">{bill.paymentMethod}</td>
                <td className="p-4 font-semibold">₹{bill.total?.toLocaleString()}</td>
                <td className="p-4">
                  <span className={`inline-block font-bold px-2 py-0.5 rounded-full text-[9px] ${
                    bill.paymentStatus === 'paid' 
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' 
                      : 'bg-rose-50 dark:bg-rose-955/40 text-rose-500 dark:text-rose-400'
                  }`}>
                    {bill.paymentStatus.toUpperCase()}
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

export default AdminBilling;
