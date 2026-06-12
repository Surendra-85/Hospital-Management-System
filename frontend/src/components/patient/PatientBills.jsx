import React, { useState } from 'react';
import { CreditCard, Printer } from 'lucide-react';

const PatientBills = ({ bills, onPayBill, onPrintReceipt }) => {
  const [activeCheckoutBill, setActiveCheckoutBill] = useState(null);
  const [checkoutCardName, setCheckoutCardName] = useState('');
  const [checkoutCardNo, setCheckoutCardNo] = useState('');
  const [checkoutCardCVV, setCheckoutCardCVV] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const handlePay = async (e) => {
    e.preventDefault();
    setCheckoutLoading(true);
    await onPayBill(activeCheckoutBill._id);
    setCheckoutLoading(false);
    setActiveCheckoutBill(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <h3 className="text-xs font-bold text-slate-400 uppercase">Billing Invoices & Receipts</h3>
      {bills.length > 0 ? (
        <div className="space-y-4">
          {bills.map((bill) => (
            <div key={bill._id} className="glass-card p-5 border border-slate-200/40 dark:border-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="font-mono font-bold text-sm text-slate-900 dark:text-white">{bill.invoiceNumber}</div>
                <div className="text-xs text-slate-400 font-semibold">{new Date(bill.createdAt).toLocaleDateString()}</div>
                <div className="flex gap-2 pt-1">
                  {bill.items.map((item, idx) => (
                    <span key={idx} className="inline-block text-[9px] bg-slate-50 dark:bg-slate-950 text-slate-550 px-1.5 py-0.5 rounded border border-slate-100 dark:border-slate-800 font-medium">{item.description}</span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-6 justify-between sm:justify-end">
                <div className="text-right">
                  <div className="text-sm font-extrabold text-slate-800 dark:text-slate-250">₹{bill.total}</div>
                  <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                    bill.paymentStatus === 'paid' 
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' 
                      : 'bg-rose-50 dark:bg-rose-955/40 text-rose-500 dark:text-rose-400'
                  }`}>
                    {bill.paymentStatus.toUpperCase()}
                  </span>
                </div>

                {bill.paymentStatus === 'unpaid' ? (
                  <button 
                    onClick={() => setActiveCheckoutBill(bill)}
                    className="bg-primary text-white font-bold px-4 py-2.5 rounded-xl text-xs hover:opacity-95 shadow active:scale-98 transition-all"
                  >
                    Pay Invoice
                  </button>
                ) : (
                  <button 
                    onClick={() => onPrintReceipt(bill)}
                    className="p-2.5 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl transition-all"
                  >
                    <Printer className="w-4.5 h-4.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 bg-slate-50 dark:bg-slate-900/50 rounded-2xl text-center text-xs text-slate-400 border border-slate-100 dark:border-slate-800">
          No billing statements issued yet.
        </div>
      )}

      {/* Card Checkout Modal */}
      {activeCheckoutBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setActiveCheckoutBill(null)} />
          <form onSubmit={handlePay} className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xl animate-in zoom-in-95 duration-200">
            <h3 className="font-bold text-slate-900 dark:text-white text-md flex items-center gap-1.5">
              <CreditCard className="w-5 h-5 text-primary" />
              Simulated Card Checkout
            </h3>
            
            <div className="space-y-1 bg-slate-50 dark:bg-slate-955 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
              <div className="text-[9px] text-slate-400 font-bold uppercase">Total Due:</div>
              <div className="text-xl font-black text-slate-900 dark:text-white">₹{activeCheckoutBill.total}</div>
              <div className="text-[9px] text-slate-450">{activeCheckoutBill.invoiceNumber}</div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-450 uppercase">Cardholder Name</label>
                <input 
                  type="text" required placeholder="John Doe" value={checkoutCardName} onChange={(e) => setCheckoutCardName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-800 dark:text-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-455 uppercase">Card Number</label>
                <input 
                  type="text" required placeholder="4000 1234 5678 9010" value={checkoutCardNo} onChange={(e) => setCheckoutCardNo(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-450 uppercase">Expiry Date</label>
                  <input type="text" required placeholder="MM/YY" className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none dark:text-white" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-450 uppercase">CVV</label>
                  <input 
                    type="password" required placeholder="•••" value={checkoutCardCVV} onChange={(e) => setCheckoutCardCVV(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-3">
              <button type="button" onClick={() => setActiveCheckoutBill(null)} className="btn-secondary py-2">Cancel</button>
              <button type="submit" className="btn-primary py-2 px-6">
                {checkoutLoading ? 'Processing...' : 'Pay INR'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default PatientBills;
