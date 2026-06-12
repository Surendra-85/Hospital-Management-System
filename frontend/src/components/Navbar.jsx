import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/authSlice.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { Menu, X, Sun, Moon, LogIn, LayoutDashboard, LogOut, Bell, Shield } from 'lucide-react';

const Navbar = () => {
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const { theme, toggleTheme } = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Simulated notifications
  const [notifications] = useState([
    { id: 1, title: 'Ambulance dispatched', time: '5m ago', type: 'emergency' },
    { id: 2, title: 'Dr. Gregory House confirmed your slot', time: '1h ago', type: 'info' }
  ]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const getDashboardPath = (role) => {
    switch (role) {
      case 'admin':
      case 'super_admin':
        return '/admin-dashboard';
      case 'doctor':
        return '/doctor-dashboard';
      case 'patient':
        return '/patient-dashboard';
      case 'receptionist':
        return '/reception-dashboard';
      case 'nurse':
        return '/emergency-dashboard';
      case 'pharmacist':
        return '/pharmacy-dashboard';
      case 'lab_technician':
        return '/lab-dashboard';
      default:
        return '/';
    }
  };

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/70 dark:bg-slate-950/70 border-b border-slate-200/50 dark:border-slate-800/50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="bg-medical-gradient p-2 rounded-xl text-white shadow-md group-hover:scale-105 transition-all duration-200">
                <Shield className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-white leading-none">
                  Medi<span className="text-primary font-extrabold">Care</span>
                </span>
                <span className="text-[10px] text-slate-400 font-medium">SUPER SPECIALITY HOSPITAL</span>
              </div>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-primary transition-colors">Home</Link>
            <a href="#departments" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-primary transition-colors">Departments</a>
            <a href="#doctors" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-primary transition-colors">Doctors</a>
            <Link to="/ai-hub" className="text-sm font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 px-3 py-1.5 rounded-lg border border-emerald-200/40 hover:bg-emerald-100 transition-colors">AI Health Assistant</Link>
            <a href="#services" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-primary transition-colors">Services</a>
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all duration-200"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Notifications */}
            {isAuthenticated && (
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all duration-200 relative"
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full"></span>
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-3 w-80 glass-panel rounded-2xl p-4 shadow-xl border border-slate-100 dark:border-slate-800 animate-in fade-in slide-in-from-top-2 duration-200">
                    <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-100 mb-2">Live Staff Alerts</h4>
                    <div className="space-y-2">
                      {notifications.map(n => (
                        <div key={n.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-xs border border-slate-100 dark:border-slate-800">
                          <div className="flex justify-between font-medium text-slate-800 dark:text-slate-200">
                            <span>{n.title}</span>
                            <span className="text-[10px] text-slate-400">{n.time}</span>
                          </div>
                          <span className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            n.type === 'emergency' ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400' : 'bg-sky-100 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400'
                          }`}>
                            {n.type.toUpperCase()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Auth Buttons */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link
                  to={getDashboardPath(user.role)}
                  className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-4 py-2.5 rounded-xl font-medium text-sm text-slate-800 dark:text-slate-200 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-primary" />
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all duration-200"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-primary transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/login"
                  className="btn-primary flex items-center gap-2 text-sm"
                >
                  <LogIn className="w-4 h-4" />
                  Book Appointment
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden glass-panel border-t border-slate-200 dark:border-slate-800 px-4 pt-2 pb-6 space-y-3 animate-in slide-in-from-top duration-300">
          <Link to="/" onClick={() => setIsOpen(false)} className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Home</Link>
          <a href="#departments" onClick={() => setIsOpen(false)} className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Departments</a>
          <a href="#doctors" onClick={() => setIsOpen(false)} className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Doctors</a>
          <Link to="/ai-hub" onClick={() => setIsOpen(false)} className="block py-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">AI Health Assistant</Link>
          <hr className="border-slate-100 dark:border-slate-800" />
          
          {isAuthenticated ? (
            <div className="space-y-2">
              <div className="text-xs text-slate-400 font-medium px-2">Signed in as: {user.name} ({user.role})</div>
              <Link
                to={getDashboardPath(user.role)}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 w-full bg-slate-100 dark:bg-slate-850 px-4 py-3 rounded-xl font-semibold text-sm text-slate-855 dark:text-slate-200"
              >
                <LayoutDashboard className="w-4 h-4 text-primary" />
                Go to Dashboard
              </Link>
              <button
                onClick={() => { handleLogout(); setIsOpen(false); }}
                className="flex items-center gap-2 w-full border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl font-semibold text-sm text-rose-500"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              onClick={() => setIsOpen(false)}
              className="btn-primary block text-center"
            >
              Sign In / Book Appointment
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
