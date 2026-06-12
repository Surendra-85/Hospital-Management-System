import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';
import { Users, Bed, CreditCard, Stethoscope } from 'lucide-react';

const COLORS = ['#0EA5E9', '#2563EB', '#14B8A6', '#22C55E', '#F59E0B', '#EF4444'];

const AdminOverview = ({ stats, charts }) => {
  if (!stats || !charts) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Grid Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-5 border border-slate-200/40 dark:border-slate-800/60 flex items-center gap-4">
          <div className="bg-sky-50 dark:bg-sky-955/20 p-3 rounded-2xl text-primary"><Users className="w-6 h-6" /></div>
          <div>
            <div className="text-[10px] text-slate-400 font-semibold uppercase">Total Patients</div>
            <div className="text-2xl font-bold dark:text-white">{stats.totalPatients}</div>
          </div>
        </div>

        <div className="glass-card p-5 border border-slate-200/40 dark:border-slate-800/60 flex items-center gap-4">
          <div className="bg-indigo-50 dark:bg-indigo-955/20 p-3 rounded-2xl text-indigo-500"><Stethoscope className="w-6 h-6" /></div>
          <div>
            <div className="text-[10px] text-slate-400 font-semibold uppercase">Total Doctors</div>
            <div className="text-2xl font-bold dark:text-white">{stats.totalDoctors}</div>
          </div>
        </div>

        <div className="glass-card p-5 border border-slate-200/40 dark:border-slate-800/60 flex items-center gap-4">
          <div className="bg-emerald-50 dark:bg-emerald-955/20 p-3 rounded-2xl text-emerald-500"><Bed className="w-6 h-6" /></div>
          <div>
            <div className="text-[10px] text-slate-400 font-semibold uppercase">Beds Occupancy</div>
            <div className="text-2xl font-bold dark:text-white">{stats.bedOccupancy}</div>
          </div>
        </div>

        <div className="glass-card p-5 border border-slate-200/40 dark:border-slate-800/60 flex items-center gap-4">
          <div className="bg-teal-50 dark:bg-teal-955/20 p-3 rounded-2xl text-teal-600"><CreditCard className="w-6 h-6" /></div>
          <div>
            <div className="text-[10px] text-slate-400 font-semibold uppercase">Total Revenue</div>
            <div className="text-2xl font-bold dark:text-white">₹{stats.totalRevenue?.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Charts Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Line Chart */}
        <div className="lg:col-span-2 glass-card p-6 border border-slate-200/40 dark:border-slate-800/60 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase">Revenue Analytics (INR)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.revenueAnalytics}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" className="hidden dark:block" />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={10} />
                <YAxis stroke="#94A3B8" fontSize={10} />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#0EA5E9" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Patient Category Pie Chart */}
        <div className="glass-card p-6 border border-slate-200/40 dark:border-slate-800/60 flex flex-col justify-between">
          <h3 className="text-xs font-bold text-slate-400 uppercase mb-4">Department Clinic Inflow</h3>
          <div className="h-56 relative flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.patientAnalytics}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {charts.patientAnalytics.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2 justify-center mt-2">
            {charts.patientAnalytics.map((dept, idx) => (
              <span key={idx} className="inline-flex items-center gap-1 text-[10px] text-slate-500 font-semibold px-2 py-0.5 bg-slate-50 dark:bg-slate-950 rounded-md border border-slate-100 dark:border-slate-800">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                {dept.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
