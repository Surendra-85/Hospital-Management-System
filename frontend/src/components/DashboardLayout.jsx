import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/authSlice.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { 
  LayoutDashboard, Users, Calendar, Activity, 
  FileText, CreditCard, Pill, FlaskConical, 
  Bed, ShieldAlert, LogOut, Sun, Moon, 
  Menu, X, Bell, UserCheck, Stethoscope
} from 'lucide-react';

const DashboardLayout = ({ children }) => {
  const { user } = useSelector(state => state.auth);
  const { theme, toggleTheme } = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  // Define menu items based on role
  const getMenuItems = (role) => {
    const common = [
      { name: 'Overview', icon: LayoutDashboard, path: getDashboardPath(role) },
    ];

    switch (role) {
      case 'admin':
      case 'super_admin':
        return [
          ...common,
          { name: 'Doctors Directory', icon: Stethoscope, path: '/admin-dashboard?tab=doctors' },
          { name: 'Patients Registry', icon: Users, path: '/admin-dashboard?tab=patients' },
          { name: 'Bed Allocations', icon: Bed, path: '/admin-dashboard?tab=beds' },
          { name: 'Pharmacy Stock', icon: Pill, path: '/admin-dashboard?tab=pharmacy' },
          { name: 'Diagnostics Lab', icon: FlaskConical, path: '/admin-dashboard?tab=lab' },
          { name: 'Invoices & Payments', icon: CreditCard, path: '/admin-dashboard?tab=billing' },
          { name: 'Emergency Command', icon: ShieldAlert, path: '/admin-dashboard?tab=emergency' },
        ];
      case 'patient':
        return [
          ...common,
          { name: 'My Profile', icon: Users, path: '/patient-dashboard?tab=profile' },
          { name: 'Book Consult', icon: Calendar, path: '/patient-dashboard?tab=book' },
          { name: 'Prescriptions', icon: FileText, path: '/patient-dashboard?tab=prescriptions' },
          { name: 'Lab Reports', icon: FlaskConical, path: '/patient-dashboard?tab=lab' },
          { name: 'Invoices', icon: CreditCard, path: '/patient-dashboard?tab=bills' },
        ];
      case 'doctor':
        return [
          ...common,
          { name: 'Queue Today', icon: Calendar, path: '/doctor-dashboard?tab=queue' },
          { name: 'Clinical Logs', icon: Activity, path: '/doctor-dashboard?tab=emr' },
          { name: 'Prescription Writer', icon: FileText, path: '/doctor-dashboard?tab=write' },
        ];
      case 'receptionist':
        return [
          ...common,
          { name: 'Patient Check-In', icon: UserCheck, path: '/reception-dashboard?tab=checkin' },
          { name: 'Bed Availability', icon: Bed, path: '/reception-dashboard?tab=beds' },
          { name: 'Billings Desk', icon: CreditCard, path: '/reception-dashboard?tab=billing' },
        ];
      case 'pharmacist':
        return [
          ...common,
          { name: 'Medicine Stock', icon: Pill, path: '/pharmacy-dashboard?tab=inventory' },
          { name: 'Supplier logs', icon: Users, path: '/pharmacy-dashboard?tab=suppliers' },
        ];
      case 'lab_technician':
        return [
          ...common,
          { name: 'Lab Tests Queue', icon: FlaskConical, path: '/lab-dashboard?tab=queue' },
        ];
      case 'nurse':
        return [
          ...common,
          { name: 'Wards & Beds', icon: Bed, path: '/emergency-dashboard?tab=beds' },
          { name: 'Ambulance Alerts', icon: ShieldAlert, path: '/emergency-dashboard?tab=trauma' },
        ];
      default:
        return common;
    }
  };

  function getDashboardPath(role) {
    switch (role) {
      case 'admin':
      case 'super_admin': return '/admin-dashboard';
      case 'doctor': return '/doctor-dashboard';
      case 'patient': return '/patient-dashboard';
      case 'receptionist': return '/reception-dashboard';
      case 'nurse': return '/emergency-dashboard';
      case 'pharmacist': return '/pharmacy-dashboard';
      case 'lab_technician': return '/lab-dashboard';
      default: return '/';
    }
  }

  const menuItems = getMenuItems(user?.role || 'patient');

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex transition-colors duration-300">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex flex-col w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-6 gap-6 shrink-0 shadow-sm">
        {/* Brand */}
        <div className="flex items-center gap-2 px-2">
          <div className="bg-medical-gradient p-1.5 rounded-xl text-white">
            <Activity className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg text-slate-900 dark:text-white leading-none">
              Medi<span className="text-primary font-bold">Care</span>
            </span>
            <span className="text-[9px] text-slate-400 font-semibold tracking-wider uppercase">PORTAL</span>
          </div>
        </div>

        {/* User Info Card */}
        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800/80">
          <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400 flex items-center justify-center font-bold text-sm">
            {user?.name?.split(' ').map(n=>n[0]).join('')}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-semibold text-xs text-slate-850 dark:text-slate-200 truncate">{user?.name}</span>
            <span className="text-[9px] font-bold text-primary uppercase tracking-wider">{user?.role?.replace('_', ' ')}</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1.5 flex-1">
          {menuItems.map((item, idx) => {
            const isActive = location.pathname + location.search === item.path || (idx === 0 && location.pathname === item.path);
            return (
              <a
                key={idx}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all duration-150 ${
                  isActive 
                    ? 'bg-medical-gradient text-white shadow-md' 
                    : 'text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.name}
              </a>
            );
          })}
        </nav>

        {/* Action buttons */}
        <div className="flex flex-col gap-2 mt-auto">
          <button
            onClick={toggleTheme}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-sky-600" />}
            Toggle Theme
          </button>
          
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all duration-150"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-bold text-md text-slate-900 dark:text-white">MediCare Portal</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-850 text-rose-500"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Mobile Sidebar Slider */}
        {isSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
              onClick={() => setIsSidebarOpen(false)}
            />
            {/* Sidebar content */}
            <div className="relative flex flex-col w-72 max-w-xs bg-white dark:bg-slate-900 h-full p-6 gap-6 shadow-xl animate-in slide-in-from-left duration-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary" />
                  <span className="font-bold text-lg dark:text-white">MediCare</span>
                </div>
                <button 
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-1 rounded-lg border border-slate-200 dark:border-slate-800"
                >
                  <X className="w-5 h-5 dark:text-white" />
                </button>
              </div>

              <nav className="flex flex-col gap-1 flex-1">
                {menuItems.map((item, idx) => (
                  <a
                    key={idx}
                    href={item.path}
                    onClick={() => setIsSidebarOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850"
                  >
                    <item.icon className="w-4 h-4" />
                    {item.name}
                  </a>
                ))}
              </nav>

              <button
                onClick={() => { handleLogout(); setIsSidebarOpen(false); }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Page children wrapper */}
        <main className="flex-1 p-6 md:p-10 overflow-y-auto no-scrollbar">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
