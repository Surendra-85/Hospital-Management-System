import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { 
  loginStart, loginSuccess, loginFailure, 
  login2FARequired, clearError 
} from '../store/authSlice.js';
import { 
  LogIn, UserPlus, KeyRound, Activity, 
  Stethoscope, ShieldCheck, Heart, User, CheckCircle 
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';

// Shortcut presets to aid fast evaluation of all dashboards!
const DEMO_PRESETS = [
  { label: 'Admin', email: 'admin@medicare.com', role: 'admin', desc: 'Analytics & Audits' },
  { label: 'Patient', email: 'patient@medicare.com', role: 'patient', desc: 'EMR, Invoices & Booking' },
  { label: 'Doctor (Cardio)', email: 'doctor.cardio@medicare.com', role: 'doctor', desc: 'Queue & Prescriptions' },
  { label: 'Doctor (Neuro)', email: 'doctor.neuro@medicare.com', role: 'doctor', desc: 'Queue & Prescriptions' },
  { label: 'Receptionist', email: 'receptionist@medicare.com', role: 'receptionist', desc: 'Check-In & Bills' },
  { label: 'Pharmacist', email: 'pharmacist@medicare.com', role: 'pharmacist', desc: 'Stock Inventory' },
  { label: 'Lab Tech', email: 'labtech@medicare.com', role: 'lab_technician', desc: 'Diagnostic Results' },
  { label: 'Nurse', email: 'nurse@medicare.com', role: 'nurse', desc: 'Emergency Ward Beds' },
];

const Login = () => {
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { loading, error, require2FA, pending2faUserId } = useSelector(state => state.auth);

  // Form toggles
  const [isRegister, setIsRegister] = useState(false);
  
  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regDOB, setRegDOB] = useState('1995-01-01');
  const [regGender, setRegGender] = useState('Male');
  const [regBlood, setRegBlood] = useState('O+');

  // 2FA Code field
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorError, setTwoFactorError] = useState(null);

  const handlePresetClick = (preset) => {
    setEmail(preset.email);
    setPassword('password123'); // Preset password seeded in utils/seedData.js
    setIsRegister(false);
    dispatch(clearError());
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    dispatch(loginStart());
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      
      if (res.data.require2FA) {
        dispatch(login2FARequired({ userId: res.data.userId }));
      } else {
        dispatch(loginSuccess(res.data));
        navigateAfterLogin(res.data.user.role);
      }
    } catch (err) {
      dispatch(loginFailure(err.response?.data?.message || 'Login failed. Invalid credentials.'));
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    dispatch(loginStart());
    try {
      const res = await axios.post('/api/auth/register', {
        name: regName,
        email: regEmail,
        password: regPassword,
        phone: regPhone,
        role: 'patient',
        additionalData: {
          dateOfBirth: regDOB,
          gender: regGender,
          bloodGroup: regBlood
        }
      });
      
      dispatch(loginSuccess(res.data));
      navigateAfterLogin('patient');
    } catch (err) {
      dispatch(loginFailure(err.response?.data?.message || 'Registration failed. Choose another email.'));
    }
  };

  const handle2faVerifySubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/auth/verify-2fa', {
        userId: pending2faUserId,
        token: twoFactorCode
      });
      if (res.data.success) {
        dispatch(loginSuccess(res.data));
        navigateAfterLogin(res.data.user.role);
      }
    } catch (err) {
      setTwoFactorError(err.response?.data?.message || 'Verification failed. Incorrect code.');
    }
  };

  const navigateAfterLogin = (role) => {
    if (redirect === 'book') {
      navigate('/#book-form');
      return;
    }
    
    switch (role) {
      case 'admin':
      case 'super_admin': navigate('/admin-dashboard'); break;
      case 'doctor': navigate('/doctor-dashboard'); break;
      case 'patient': navigate('/patient-dashboard'); break;
      case 'receptionist': navigate('/reception-dashboard'); break;
      case 'nurse': navigate('/emergency-dashboard'); break;
      case 'pharmacist': navigate('/pharmacy-dashboard'); break;
      case 'lab_technician': navigate('/lab-dashboard'); break;
      default: navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors duration-300">
      <Navbar />

      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 gap-8 items-stretch justify-center">
        
        {/* Left Side: Login / Register Panel */}
        <div className="flex-1 max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/40 dark:border-slate-800/80 p-8 flex flex-col justify-between shadow-sm">
          
          {/* Header */}
          <div className="space-y-2 mb-8">
            <div className="flex items-center gap-2">
              <Activity className="w-6 h-6 text-primary" />
              <span className="font-bold text-lg dark:text-white">MediCare Portal</span>
            </div>
            <h2 className="text-xl font-bold text-slate-950 dark:text-white">
              {require2FA 
                ? 'Two-Factor Authentication' 
                : isRegister 
                  ? 'Create Patient Account' 
                  : 'Portal Access'
              }
            </h2>
            <p className="text-xs text-slate-400">
              {require2FA 
                ? 'Security lock enabled. Verification required.' 
                : isRegister 
                  ? 'Sign up to manage checkups, reports, and payments.' 
                  : 'Enter clinical credentials to enter dashboard.'
              }
            </p>
          </div>

          {/* Form Area */}
          {require2FA ? (
            /* 2FA Form */
            <form onSubmit={handle2faVerifySubmit} className="space-y-6 flex-1 flex flex-col justify-center">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-500">2FA OTP Verification Code</label>
                <input
                  type="text"
                  required
                  placeholder="Enter 6-digit code"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-center font-bold tracking-widest text-lg outline-none focus:border-primary text-slate-900 dark:text-white"
                />
                <span className="text-[10px] text-primary font-semibold text-center mt-1">💡 For demo evaluation, enter: 123456</span>
              </div>

              {twoFactorError && (
                <div className="p-3.5 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-455 text-xs rounded-xl font-medium">
                  {twoFactorError}
                </div>
              )}

              <button type="submit" className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                <ShieldCheck className="w-4.5 h-4.5" />
                Verify and Access
              </button>
            </form>
          ) : isRegister ? (
            /* Register Form */
            <form onSubmit={handleRegisterSubmit} className="space-y-5 flex-1 overflow-y-auto no-scrollbar max-h-[500px]">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Full Name</label>
                <input
                  type="text" required placeholder="E.g., John Doe" value={regName} onChange={(e) => setRegName(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-800 dark:text-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Email Address</label>
                <input
                  type="email" required placeholder="johndoe@email.com" value={regEmail} onChange={(e) => setRegEmail(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-800 dark:text-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Password</label>
                <input
                  type="password" required placeholder="••••••••" value={regPassword} onChange={(e) => setRegPassword(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-800 dark:text-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Phone Number</label>
                <input
                  type="text" required placeholder="+91 XXXXX XXXXX" value={regPhone} onChange={(e) => setRegPhone(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-primary text-slate-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">DOB</label>
                  <input
                    type="date" required value={regDOB} onChange={(e) => setRegDOB(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-3 py-2 text-[10px] outline-none dark:text-white"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Gender</label>
                  <select
                    value={regGender} onChange={(e) => setRegGender(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-3 py-2 text-[10px] outline-none dark:text-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Blood</label>
                  <select
                    value={regBlood} onChange={(e) => setRegBlood(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-3 py-2 text-[10px] outline-none dark:text-white"
                  >
                    <option value="A+">A+</option>
                    <option value="O+">O+</option>
                    <option value="B+">B+</option>
                    <option value="AB+">AB+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs rounded-xl font-medium">
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 flex items-center justify-center gap-2">
                <UserPlus className="w-4 h-4" />
                {loading ? 'Registering...' : 'Sign Up'}
              </button>

              <div className="text-center text-xs text-slate-400 mt-4">
                Already registered?{' '}
                <button type="button" onClick={() => { setIsRegister(false); dispatch(clearError()); }} className="text-primary font-bold hover:underline">
                  Sign In
                </button>
              </div>
            </form>
          ) : (
            /* Login Form */
            <form onSubmit={handleLoginSubmit} className="space-y-6 flex-1 flex flex-col justify-center">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@medicare.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none focus:border-primary text-slate-850 dark:text-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none focus:border-primary text-slate-850 dark:text-white"
                />
              </div>

              {error && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs rounded-xl font-medium border border-rose-100 dark:border-rose-900/20">
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                <LogIn className="w-4 h-4" />
                {loading ? 'Authenticating...' : 'Sign In'}
              </button>

              <div className="text-center text-xs text-slate-400">
                New patient?{' '}
                <button type="button" onClick={() => { setIsRegister(true); dispatch(clearError()); }} className="text-primary font-bold hover:underline">
                  Create Account
                </button>
              </div>
            </form>
          )}

          {/* Compliance Info */}
          <div className="text-[9px] text-center text-slate-450 uppercase mt-6 tracking-wide font-medium">
            🔒 Protected by HIPAA & secure JWT sockets
          </div>
        </div>

        {/* Right Side: Demo Presets Panel */}
        <div className="flex-1 bg-slate-100/40 dark:bg-slate-900/40 border border-slate-200/30 dark:border-slate-800/40 rounded-3xl p-8 flex flex-col gap-6">
          <div className="space-y-1">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1.5">
              <KeyRound className="w-4.5 h-4.5 text-primary" />
              Demo Roles Fast-Access Panel
            </h3>
            <p className="text-xs text-slate-500">
              Click any role preset below to automatically fill the login form. Easily test and evaluate distinct role layouts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            {DEMO_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => handlePresetClick(preset)}
                className="group flex flex-col justify-between p-4 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-2xl hover:border-primary text-left transition-all duration-200 hover:shadow-sm"
              >
                <div className="flex justify-between items-start w-full">
                  <span className="text-xs font-bold text-slate-900 dark:text-white capitalize group-hover:text-primary transition-colors">
                    {preset.label}
                  </span>
                  <span className="text-[9px] font-bold text-slate-400 dark:text-slate-550 tracking-wider">
                    {preset.role.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 font-medium truncate w-full">
                  {preset.desc}
                </div>
              </button>
            ))}
          </div>

          <div className="p-3.5 bg-sky-50 dark:bg-sky-950/20 text-xs text-slate-600 dark:text-slate-350 rounded-2xl border border-sky-100 dark:border-sky-900/30">
            ℹ️ All presets share the default password: <span className="font-bold text-primary">password123</span>. Testing is zero-setup!
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
