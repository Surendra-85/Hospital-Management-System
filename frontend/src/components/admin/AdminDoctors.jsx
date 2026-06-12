import React, { useState } from 'react';
import { Plus, Stethoscope } from 'lucide-react';

const AdminDoctors = ({ doctors, onAddDoctor }) => {
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [newDocName, setNewDocName] = useState('');
  const [newDocEmail, setNewDocEmail] = useState('');
  const [newDocPhone, setNewDocPhone] = useState('');
  const [newDocSpecialty, setNewDocSpecialty] = useState('General Physician');
  const [newDocDept, setNewDocDept] = useState('Emergency Care');
  const [newDocFee, setNewDocFee] = useState(500);

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddDoctor({
      name: newDocName,
      email: newDocEmail,
      phone: newDocPhone,
      role: 'doctor',
      additionalData: {
        specialty: newDocSpecialty,
        qualification: 'MBBS, MD',
        experience: 8,
        fee: Number(newDocFee),
        roomNumber: `OPD-${Math.floor(100 + Math.random() * 900)}`,
        department: newDocDept,
      }
    });
    setShowAddDoctor(false);
    setNewDocName('');
    setNewDocEmail('');
    setNewDocPhone('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex justify-between items-center">
        <h2 className="text-md font-bold text-slate-900 dark:text-white uppercase tracking-tight">Active Medical Specialists</h2>
        <button 
          onClick={() => setShowAddDoctor(!showAddDoctor)} 
          className="btn-primary py-2 px-4 text-xs font-bold flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Specialist
        </button>
      </div>

      {showAddDoctor && (
        <form onSubmit={handleSubmit} className="glass-card p-6 border border-primary/20 dark:border-primary/40 grid grid-cols-1 sm:grid-cols-3 gap-6 animate-in slide-in-from-top duration-300">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Specialist Name</label>
            <input type="text" required placeholder="E.g., Dr. Gregory House" value={newDocName} onChange={(e) => setNewDocName(e.target.value)} className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-primary text-slate-900 dark:text-white" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Email</label>
            <input type="email" required placeholder="house@medicare.com" value={newDocEmail} onChange={(e) => setNewDocEmail(e.target.value)} className="bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-primary text-slate-900 dark:text-white" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Phone</label>
            <input type="text" required placeholder="+91 XXXXX XXXXX" value={newDocPhone} onChange={(e) => setNewDocPhone(e.target.value)} className="bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-primary text-slate-900 dark:text-white" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Specialization Specialty</label>
            <input type="text" required placeholder="Cardiologist consultant" value={newDocSpecialty} onChange={(e) => setNewDocSpecialty(e.target.value)} className="bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-primary text-slate-900 dark:text-white" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Department</label>
            <select value={newDocDept} onChange={(e) => setNewDocDept(e.target.value)} className="bg-slate-55 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none dark:text-white">
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology">Neurology</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="Orthopedics">Orthopedics</option>
              <option value="General OPD">General OPD</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Consult Fee</label>
            <input type="number" required value={newDocFee} onChange={(e) => setNewDocFee(e.target.value)} className="bg-slate-55 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-primary text-slate-900 dark:text-white" />
          </div>
          <div className="sm:col-span-3 flex justify-end gap-3 pt-3">
            <button type="button" onClick={() => setShowAddDoctor(false)} className="btn-secondary py-2">Cancel</button>
            <button type="submit" className="btn-primary py-2 px-6">Save Doctor Profile</button>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/40 dark:border-slate-800 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
              <th className="p-4">Doctor</th>
              <th className="p-4">Department / Specialty</th>
              <th className="p-4">Room No.</th>
              <th className="p-4">OPD Fee</th>
              <th className="p-4">Rating</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
            {doctors.map(doc => (
              <tr key={doc._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40 text-slate-700 dark:text-slate-200">
                <td className="p-4">
                  <div className="font-semibold text-slate-900 dark:text-white">{doc.name}</div>
                  <div className="text-[10px] text-slate-400">{doc.email}</div>
                </td>
                <td className="p-4">
                  <div className="font-semibold text-slate-800 dark:text-slate-350">{doc.department}</div>
                  <div className="text-[10px] text-slate-450">{doc.specialty}</div>
                </td>
                <td className="p-4 font-mono font-bold text-[11px]">{doc.roomNumber}</td>
                <td className="p-4 font-semibold">₹{doc.fee}</td>
                <td className="p-4">⭐ {doc.ratings}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDoctors;
