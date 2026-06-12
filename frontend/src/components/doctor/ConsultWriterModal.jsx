import React, { useState } from 'react';
import { FileText, Plus, Trash2 } from 'lucide-react';

const ConsultWriterModal = ({ appointment, onSaveConsult, onClose }) => {
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [medicines, setMedicines] = useState([{ name: '', dosage: '1-0-1', frequency: 'After Meals', duration: '5 Days' }]);
  const [submitLoading, setSubmitLoading] = useState(false);

  const handleAddMedicineRow = () => {
    setMedicines([...medicines, { name: '', dosage: '1-0-1', frequency: 'After Meals', duration: '5 Days' }]);
  };

  const handleRemoveMedicineRow = (idx) => {
    if (medicines.length > 1) {
      setMedicines(medicines.filter((_, i) => i !== idx));
    }
  };

  const handleMedicineChange = (idx, field, value) => {
    const updated = [...medicines];
    updated[idx][field] = value;
    setMedicines(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    await onSaveConsult({
      patientId: appointment.patientId,
      medicines,
      diagnosis,
      notes
    });
    setSubmitLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} />
      <form onSubmit={handleSubmit} className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xl animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto no-scrollbar">
        <h3 className="font-bold text-slate-900 dark:text-white text-md flex items-center gap-1.5">
          <FileText className="w-5 h-5 text-primary" />
          Electronic Medical Record (EMR) Editor
        </h3>

        <div className="space-y-1.5 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80">
          <div className="text-[9px] text-slate-400 font-bold uppercase">Consulting Patient:</div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">{appointment.patientName}</div>
          <p className="text-[10px] text-slate-500 italic mt-0.5">Symptoms: {appointment.symptoms || 'None reported'}</p>
        </div>

        {/* Diagnosis */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-505 uppercase">Clinical Diagnosis</label>
          <input 
            type="text" required placeholder="E.g. Chronic migraine with ocular aura" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-900 dark:text-white"
          />
        </div>

        {/* Notes */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-505 uppercase">Clinical Advisory Notes</label>
          <textarea 
            placeholder="E.g., Restrict screen usage to < 2 hours daily, schedule MRI if episodes repeat..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={2}
            className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-900 dark:text-white"
          />
        </div>

        {/* Medicines List */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Prescribed Medicines</label>
            <button type="button" onClick={handleAddMedicineRow} className="text-xs font-bold text-primary flex items-center gap-0.5">
              <Plus className="w-3.5 h-3.5" /> Add Medicine
            </button>
          </div>

          <div className="space-y-3">
            {medicines.map((med, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center bg-slate-55 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/80">
                <input 
                  type="text" required placeholder="Medicine Name" value={med.name} onChange={(e) => handleMedicineChange(idx, 'name', e.target.value)}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg px-2 py-1 text-xs outline-none text-slate-900 dark:text-white sm:col-span-2"
                />
                <input 
                  type="text" required placeholder="Dosage (1-0-1)" value={med.dosage} onChange={(e) => handleMedicineChange(idx, 'dosage', e.target.value)}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg px-2 py-1 text-xs outline-none text-slate-900 dark:text-white"
                />
                <div className="flex items-center justify-between">
                  <input 
                    type="text" required placeholder="5 Days" value={med.duration} onChange={(e) => handleMedicineChange(idx, 'duration', e.target.value)}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg px-2 py-1 text-[10px] outline-none text-slate-900 dark:text-white w-20"
                  />
                  <button type="button" onClick={() => handleRemoveMedicineRow(idx)} className="text-rose-500 hover:text-rose-600 ml-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3 justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
          <button type="button" onClick={onClose} className="btn-secondary py-2">Close Editor</button>
          <button type="submit" disabled={submitLoading} className="btn-primary py-2 px-6">
            {submitLoading ? 'Publishing EMR...' : 'Publish Prescription & Bill'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ConsultWriterModal;
