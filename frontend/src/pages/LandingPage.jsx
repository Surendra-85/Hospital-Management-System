import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { 
  Heart, Brain, Shield, Clock, Users, Calendar, 
  Smile, Star, ArrowRight, ChevronRight, Activity, 
  Search, Sparkles, Plus, Award
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import TypingText from '../components/TypingText.jsx';
import Testimonials from '../components/Testimonials.jsx';

const STATS = [
  { value: '500+', label: 'Specialist Doctors', icon: Users },
  { value: '55+', label: 'Modern Departments', icon: Activity },
  { value: '100k+', label: 'Patients Treated', icon: Smile },
  { value: '24/7', label: 'Emergency Care', icon: Clock },
];

const DEPARTMENTS = [
  { name: 'Cardiology', count: '12 Doctors', icon: Heart, desc: 'Advanced cardiac screenings, coronary intervention and bypass care.' },
  { name: 'Neurology', count: '8 Doctors', icon: Brain, desc: 'Complex brain surgeries, headache clinics and peripheral neuropathy treatments.' },
  { name: 'Orthopedics', count: '15 Doctors', icon: Shield, desc: 'Joint reconstructions, bone fractures repair and rehabilitation therapy.' },
  { name: 'Pediatrics', count: '10 Doctors', icon: Smile, desc: 'Compassionate pediatric wellness exams, immunizations and child therapy.' },
];

const PARTNER_LOGOS = [
  'Apollo Wards', 'Linear Health', 'Stripe Payments', 'Epic Systems', 'Notion Labs', 'Apple Healthcare'
];

const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector(state => state.auth);
  
  const [doctors, setDoctors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [bookingDept, setBookingDept] = useState('General Medicine');
  const [bookingDoc, setBookingDoc] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('09:00 AM - 11:00 AM');
  const [bookingSymptoms, setBookingSymptoms] = useState('');
  const [bookingType, setBookingType] = useState('in-person');
  
  const [bookingMessage, setBookingMessage] = useState(null);
  const [bookingError, setBookingError] = useState(null);

  useEffect(() => {
    axios.get('/api/doctors')
      .then(res => {
        if (res.data.success) {
          setDoctors(res.data.data);
          if (res.data.data.length > 0) {
            setBookingDoc(res.data.data[0].userId);
          }
        }
      })
      .catch(err => console.error(err));
  }, []);

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login?redirect=book');
      return;
    }

    try {
      const token = localStorage.getItem('medicare_token');
      const res = await axios.post('/api/appointments', {
        doctorId: bookingDoc,
        department: bookingDept,
        date: bookingDate,
        timeSlot: bookingTime,
        symptoms: bookingSymptoms,
        consultationType: bookingType
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setBookingMessage('🎉 Appointment booked successfully! Review in your Patient Dashboard.');
        setBookingError(null);
        setBookingSymptoms('');
      }
    } catch (err) {
      setBookingError(err.response?.data?.message || 'Failed to book appointment.');
      setBookingMessage(null);
    }
  };

  const filteredDoctors = doctors.filter(doc => 
    doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.specialty.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-10 pb-20 md:py-32 overflow-hidden bg-white dark:bg-slate-950">
        <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-sky-200/40 dark:bg-sky-950/20 rounded-full blur-[100px] animate-pulse-slow"></div>
        <div className="absolute bottom-10 right-1/4 w-[500px] h-[500px] bg-teal-200/30 dark:bg-teal-955/10 rounded-full blur-[100px] animate-pulse-slow"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-50 dark:bg-sky-955/40 text-sky-600 dark:text-sky-400 border border-sky-100 dark:border-sky-900/30 text-xs font-semibold">
                <Sparkles className="w-4 h-4 text-primary" />
                Trusted by 100,000+ patients
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                Advanced Healthcare <br />
                <TypingText text="For A Better Tomorrow" delay={120} className="medical-gradient-text" />
              </h1>

              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Experience world-class medical diagnostics, real-time doctor check-in queues, and encrypted EHR records.
              </p>

              {/* Statistics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl mx-auto lg:mx-0">
                {STATS.map((stat, idx) => (
                  <div key={idx} className="p-4 bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800 rounded-2xl hover:scale-105 transition-transform duration-200">
                    <stat.icon className="w-5 h-5 text-primary mx-auto lg:mx-0 mb-1" />
                    <div className="text-lg font-bold text-slate-900 dark:text-white">{stat.value}</div>
                    <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{stat.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <a href="#book-form" className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center">
                  Book Consult
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Link to="/ai-hub" className="btn-secondary flex items-center gap-2 w-full sm:w-auto justify-center">
                  Symptom Checker AI
                </Link>
              </div>
            </div>

            {/* Right Side: Active queues widget mock */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md bg-white/70 dark:bg-slate-900/70 backdrop-blur-md p-6 rounded-3xl border border-white/40 dark:border-slate-800/40 shadow-2xl animate-float-slow">
                <div className="flex items-center justify-between mb-5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Live Hospital Queue</span>
                  <span className="h-2 w-2 bg-emerald-500 rounded-full animate-ping"></span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-slate-850">
                    <div className="w-8 h-8 rounded-lg bg-sky-100 dark:bg-sky-955/20 flex items-center justify-center text-primary font-bold text-xs">DS</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">Dr. Stephen Strange</div>
                      <div className="text-[9px] text-slate-450">Neurology wing • 11:30 AM</div>
                    </div>
                    <span className="text-[9px] bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold">ACTIVE</span>
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-955/60 rounded-2xl border border-slate-100 dark:border-slate-850">
                    <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-955/20 flex items-center justify-center text-teal-600 font-bold text-xs">GH</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">Dr. Gregory House</div>
                      <div className="text-[9px] text-slate-450">Cardiology wing • 02:00 PM</div>
                    </div>
                    <span className="text-[9px] bg-amber-100 dark:bg-amber-955/40 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full font-bold">1 SEAT LEFT</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200/40 dark:border-slate-800 flex justify-between text-center">
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-250">98.4%</div>
                    <div className="text-[9px] text-slate-400 uppercase font-semibold">Cure Rate</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-250">12 Mins</div>
                    <div className="text-[9px] text-slate-400 uppercase font-semibold">Wait Time</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-250">14 Beds</div>
                    <div className="text-[9px] text-slate-400 uppercase font-semibold">ICU Available</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Partner Network Marquee */}
      <section className="py-8 bg-slate-100/40 dark:bg-slate-900/40 border-y border-slate-200/30 dark:border-slate-800/20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 flex justify-around items-center gap-6 flex-wrap opacity-60">
          {PARTNER_LOGOS.map((logo, idx) => (
            <span key={idx} className="text-xs font-extrabold tracking-widest text-slate-400 dark:text-slate-500 hover:text-primary transition-colors cursor-default uppercase">
              {logo}
            </span>
          ))}
        </div>
      </section>

      {/* Departments Section */}
      <section id="departments" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-16">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Our Medical Departments</h2>
          <p className="text-xs text-slate-500 max-w-xl mx-auto">Explore specialty hubs offering state-of-the-art diagnostics and inpatient ward facilities.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {DEPARTMENTS.map((dept, idx) => (
            <div key={idx} className="glass-card p-6 border border-slate-200/40 dark:border-slate-800/60 hover:-translate-y-1 transition-all duration-300">
              <div className="bg-sky-50 dark:bg-sky-955/40 p-3 rounded-xl text-primary w-fit mb-4">
                <dept.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{dept.name}</h3>
              <p className="text-xs text-slate-550 dark:text-slate-400 mb-4">{dept.desc}</p>
              <div className="flex justify-between items-center text-xs border-t border-slate-100 dark:border-slate-800/80 pt-3">
                <span className="font-semibold text-primary">{dept.count}</span>
                <span className="text-slate-400 hover:text-primary cursor-pointer flex items-center gap-0.5">Explore <ChevronRight className="w-3.5 h-3.5" /></span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-slate-100/30 dark:bg-slate-950/20 border-y border-slate-200/40 dark:border-slate-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">What Our Patients Say</h2>
            <p className="text-xs text-slate-500">Real clinical reports feedback from verified patients.</p>
          </div>
          <Testimonials />
        </div>
      </section>

      {/* Doctors Section */}
      <section id="doctors" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Meet Our Specialists</h2>
              <p className="text-xs text-slate-500">Book diagnostic checkups and video consultations with senior practitioners.</p>
            </div>

            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search specialty, name..."
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-primary transition-colors dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {filteredDoctors.map((doc, idx) => (
              <div key={idx} className="glass-card overflow-hidden hover:-translate-y-1 transition-all duration-300 flex flex-col border border-slate-200/40 dark:border-slate-800/60">
                <div className="p-6 flex-1 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-sky-400 to-primary text-white flex items-center justify-center font-bold text-lg uppercase">
                      {doc.name.replace('Dr. ', '')[0]}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm">{doc.name}</h3>
                      <p className="text-xs text-slate-400 font-semibold">{doc.specialty}</p>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex justify-between">
                      <span>Experience:</span>
                      <span className="font-semibold text-slate-850 dark:text-slate-200">{doc.experience} Years</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Qualifications:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[180px]">{doc.qualification}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>OPD Fee:</span>
                      <span className="font-semibold text-slate-850 dark:text-slate-200">₹{doc.fee}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-xs text-amber-500 bg-amber-50 dark:bg-amber-955/20 px-2 py-0.5 rounded-lg w-fit">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span className="font-bold">{doc.ratings} Ratings</span>
                  </div>
                </div>

                <div className="p-4 bg-slate-50/50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 font-medium">Available Mon - Sat</span>
                  <a href="#book-form" onClick={() => { setBookingDoc(doc.userId); setBookingDept(doc.department); }} className="text-xs text-primary font-bold hover:underline flex items-center gap-0.5">
                    Book Now <ChevronRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking Form Section */}
      <section id="book-form" className="py-20 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card p-8 md:p-12 border border-slate-200/40 dark:border-slate-800/80">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Book An Appointment</h2>
            <p className="text-xs text-slate-400">Secure real-time slots for clinics and video consultations.</p>
          </div>

          <form onSubmit={handleBookAppointment} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase">Department</label>
                <select
                  value={bookingDept}
                  onChange={(e) => setBookingDept(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none focus:border-primary dark:text-white font-semibold"
                >
                  <option value="General Medicine">General Medicine</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="Neurology">Neurology</option>
                  <option value="Pediatrics">Pediatrics</option>
                  <option value="Orthopedics">Orthopedics</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase">Doctor</label>
                <select
                  value={bookingDoc}
                  onChange={(e) => setBookingDoc(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none focus:border-primary dark:text-white font-semibold"
                >
                  {doctors.map(d => (
                    <option key={d.userId} value={d.userId}>{d.name} ({d.specialty})</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase">Date</label>
                <input
                  type="date"
                  required
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none focus:border-primary dark:text-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase">Time Slot</label>
                <select
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none focus:border-primary dark:text-white"
                >
                  <option value="09:00 AM - 11:00 AM">09:00 AM - 11:00 AM</option>
                  <option value="11:00 AM - 01:00 PM">11:00 AM - 01:00 PM</option>
                  <option value="02:00 PM - 04:00 PM">02:00 PM - 04:00 PM</option>
                  <option value="04:00 PM - 06:00 PM">04:00 PM - 06:00 PM</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase">Consultation Mode</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setBookingType('in-person')}
                    className={`py-3 rounded-xl border text-xs font-bold transition-all duration-200 ${
                      bookingType === 'in-person'
                        ? 'bg-primary border-primary text-white shadow-md'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-400'
                    }`}
                  >
                    In-Person OPD
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingType('video')}
                    className={`py-3 rounded-xl border text-xs font-bold transition-all duration-200 ${
                      bookingType === 'video'
                        ? 'bg-primary border-primary text-white shadow-md'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-655 dark:text-slate-400'
                    }`}
                  >
                    Video Consult
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className="text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase">Describe Symptoms</label>
                <textarea
                  value={bookingSymptoms}
                  onChange={(e) => setBookingSymptoms(e.target.value)}
                  placeholder="E.g., Mild headache, tooth sensitivity, fever since last evening..."
                  rows={3}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-xl px-4 py-3 text-xs outline-none focus:border-primary dark:text-white"
                />
              </div>
            </div>

            {bookingMessage && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-semibold border border-emerald-100 dark:border-emerald-900/30">
                {bookingMessage}
              </div>
            )}

            {bookingError && (
              <div className="p-4 bg-rose-50 dark:bg-rose-955/40 text-rose-650 dark:text-rose-400 rounded-xl text-xs font-semibold border border-rose-100 dark:border-rose-900/30">
                {bookingError}
              </div>
            )}

            <button type="submit" className="btn-primary w-full py-3">
              Confirm Appointment Booking
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="flex justify-center items-center gap-2">
            <Activity className="w-6 h-6 text-primary" />
            <span className="font-bold text-lg">MediCare Hospital</span>
          </div>
          <p className="text-xs text-slate-400 max-w-md mx-auto">Providing advanced healthcare networks and smart EHR diagnostics for global health wellness.</p>
          <div className="text-[10px] text-slate-500">© 2026 MediCare Inc. All Rights Reserved. HIPAA & HL7 standards compliant.</div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
