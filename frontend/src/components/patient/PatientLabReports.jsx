import React from 'react';

const PatientLabReports = ({ labReports }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <h3 className="text-xs font-bold text-slate-400 uppercase">Diagnostic Test Results</h3>
      {labReports.length > 0 ? (
        <div className="space-y-6">
          {labReports.map((report) => (
            <div key={report._id} className="glass-card p-6 border border-slate-200/40 dark:border-slate-850">
              <div className="flex justify-between items-start border-b border-slate-105/90 pb-4 mb-4">
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{report.testName}</h4>
                  <div className="text-[9px] text-slate-400 font-semibold uppercase">Technician: {report.technicianName || 'Pending Allocation'}</div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  report.status === 'completed' 
                    ? 'bg-emerald-50 dark:bg-emerald-955/20 text-emerald-600' 
                    : 'bg-amber-50 dark:bg-amber-955/20 text-amber-600'
                }`}>
                  {report.status.toUpperCase()}
                </span>
              </div>

              {report.status === 'completed' ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {report.results.map((res, i) => (
                      <div key={i} className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 rounded-xl">
                        <div className="text-[10px] text-slate-400 font-bold uppercase">{res.parameter}</div>
                        <div className="text-sm font-extrabold text-primary mt-1">{res.value}</div>
                        <div className="text-[9px] text-slate-500 mt-1 font-semibold">Ref: {res.referenceRange}</div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic">Findings: {report.resultSummary}</p>
                </div>
              ) : (
                <div className="text-xs text-slate-400 italic">Sample is currently in processing queue. Results will publish shortly.</div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 bg-slate-50 dark:bg-slate-900/50 rounded-2xl text-center text-xs text-slate-400 border border-slate-100 dark:border-slate-800">
          No diagnostic lab tests found on record.
        </div>
      )}
    </div>
  );
};

export default PatientLabReports;
