import React, { useState } from 'react';
import { ShieldAlert, Truck } from 'lucide-react';

const AdminEmergency = ({ onDispatchAmbulance, dispatchResult }) => {
  const [pickupLoc, setPickupLoc] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onDispatchAmbulance({ pickupLocation: pickupLoc });
    setPickupLoc('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in fade-in duration-200">
      {/* Dispatch panel */}
      <form onSubmit={handleSubmit} className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-3xl p-6 space-y-6 shadow-sm">
        <h3 className="font-bold text-slate-900 dark:text-white text-md flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-rose-500" />
          Dispatch Ambulance Trauma Unit
        </h3>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-500">Pickup Location Coordinate</label>
          <input 
            type="text" required placeholder="E.g., Highway Plaza Road, kilometer 44" value={pickupLoc} onChange={(e) => setPickupLoc(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none focus:border-rose-500 text-slate-900 dark:text-white"
          />
        </div>

        <button type="submit" className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2">
          <Truck className="w-4.5 h-4.5" /> Dispatch Emergency Vehicle
        </button>
      </form>

      {/* Live tracking logs */}
      <div className="lg:col-span-7">
        {dispatchResult ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-5 shadow-sm animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="text-xs font-bold text-slate-400 uppercase">Dispatch status</span>
              <span className="text-xs font-bold text-rose-500 flex items-center gap-1">
                🚨 {dispatchResult.status}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between border-b border-slate-55 dark:border-slate-950 pb-2">
                <span className="text-slate-450">Alert ID:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{dispatchResult.alertId}</span>
              </div>
              <div className="flex justify-between border-b border-slate-55 dark:border-slate-950 pb-2">
                <span className="text-slate-450">Trauma Case:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{dispatchResult.emergencyType}</span>
              </div>
              <div className="flex justify-between border-b border-slate-55 dark:border-slate-950 pb-2">
                <span className="text-slate-450">Pickup Coordinate:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{dispatchResult.pickupLocation}</span>
              </div>
              <div className="flex justify-between border-b border-slate-55 dark:border-slate-950 pb-2">
                <span className="text-slate-450">Ambulance Team:</span>
                <div>
                  <div className="font-semibold text-slate-800 dark:text-slate-200 text-right">{dispatchResult.driverName}</div>
                  <div className="text-[10px] text-slate-400 text-right">{dispatchResult.driverPhone}</div>
                </div>
              </div>
              <div className="flex justify-between pt-2">
                <span className="text-slate-455">Estimated Arrival:</span>
                <span className="font-bold text-emerald-500">{dispatchResult.etaMinutes} mins</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-64 rounded-3xl bg-slate-100/40 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center p-6">
            <Truck className="w-10 h-10 text-slate-400 mb-2" />
            <div className="text-sm font-bold text-slate-500">Live Ambulance Tracking</div>
            <p className="text-xs text-slate-400 max-w-xs mt-1">Submit dispatch details on the left console to simulate live emergency tracking.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminEmergency;
