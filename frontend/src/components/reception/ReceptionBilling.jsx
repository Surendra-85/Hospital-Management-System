import React, { useState } from 'react';
import { CreditCard, Plus, Trash2 } from 'lucide-react';

const ReceptionBilling = ({ patients, bills, onCreateBill }) => {
  const [patientId, setPatientId] = useState(patients[0]?.userId || '');
  const [billItems, setBillItems] = useState([{ description: 'General Consultation', quantity: 1, unitPrice: 350 }]);
  const [billDiscount, setBillDiscount] = useState(0);
  const [successMsg, setSuccessMsg] = useState(null);

  const handleAddBillItem = () => {
    setBillItems([...billItems, { description: '', quantity: 1, unitPrice: 0 }]);
  };

  const handleRemoveBillItem = (idx) => {
    if (billItems.length > 1) {
      setBillItems(billItems.filter((_, i) => i !== idx));
    }
  };

  const handleBillItemChange = (idx, field, value) => {
    const updated = [...billItems];
    updated[idx][field] = value;
    setBillItems(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onCreateBill({
      patientId,
      items: billItems,
      discount: Number(billDiscount)
    });
    setSuccessMsg('🎉 Bill Invoice created successfully!');
    setBillItems([{ description: 'General Consultation', quantity: 1, unitPrice: 350 }]);
    setBillDiscount(0);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in fade-in duration-200">
      
      {/* Bill creation form */}
      <form onSubmit={handleSubmit} className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-3xl p-6 space-y-6 shadow-sm">
        <h3 className="font-bold text-slate-900 dark:text-white text-md flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-primary" /> Create New Bill Invoice
        </h3>

        {/* Patient */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-500 uppercase">Select Registered Patient</label>
          <select
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none dark:text-white"
          >
            {patients.map(p => (
              <option key={p._id} value={p.userId}>{p.name} ({p.phone})</option>
            ))}
          </select>
        </div>

        {/* Bill Items */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Invoice Charges Items</label>
            <button type="button" onClick={handleAddBillItem} className="text-xs font-bold text-primary flex items-center gap-0.5">
              <Plus className="w-3.5 h-3.5" /> Add Item
            </button>
          </div>

          <div className="space-y-3">
            {billItems.map((item, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                <input 
                  type="text" required placeholder="Consult/Bed/Test..." value={item.description} onChange={(e) => handleBillItemChange(idx, 'description', e.target.value)}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg px-2 py-1 text-xs outline-none text-slate-900 dark:text-white sm:col-span-2"
                />
                <input 
                  type="number" required placeholder="Cost" value={item.unitPrice} onChange={(e) => handleBillItemChange(idx, 'unitPrice', e.target.value)}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg px-2 py-1 text-xs outline-none text-slate-900 dark:text-white"
                />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">Qty: 1</span>
                  <button type="button" onClick={() => handleRemoveBillItem(idx)} className="text-rose-500 hover:text-rose-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Discount */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-500 uppercase">Discount (INR)</label>
          <input 
            type="number" required value={billDiscount} onChange={(e) => setBillDiscount(e.target.value)}
            className="bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-900 dark:text-white"
          />
        </div>

        {successMsg && (
          <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl font-semibold border border-emerald-100 dark:border-emerald-900/35">
            {successMsg}
          </div>
        )}

        <button type="submit" className="w-full btn-primary py-3">
          Dispatch Invoice
        </button>
      </form>

      {/* Invoices list */}
      <div className="lg:col-span-7 space-y-6">
        <h3 className="text-xs font-bold text-slate-400 uppercase">Latest Invoices Issued</h3>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                <th className="p-4">Invoice No.</th>
                <th className="p-4">Patient</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs text-slate-700 dark:text-slate-200">
              {bills.map(bill => (
                <tr key={bill._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40">
                  <td className="p-4 font-mono font-bold">{bill.invoiceNumber}</td>
                  <td className="p-4 font-semibold text-slate-900 dark:text-white">{bill.patientName}</td>
                  <td className="p-4 font-semibold">₹{bill.total}</td>
                  <td className="p-4">
                    <span className={`inline-block font-bold px-2 py-0.5 rounded-full text-[9px] ${
                      bill.paymentStatus === 'paid' 
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' 
                        : 'bg-rose-50 dark:bg-rose-955/40 text-rose-505 dark:text-rose-400'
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

    </div>
  );
};

export default ReceptionBilling;
