import React, { useState, useEffect } from 'react';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';

const REVIEWS = [
  {
    name: 'Sarah Connor',
    role: 'Cardiology Patient',
    text: 'The cardiac OPD queue check-in was incredibly fast, and Dr. House gave me clear advisory instructions. Downloading my invoice PDF took a single click! Absolute world class UI.',
    rating: 5,
    avatar: 'SC'
  },
  {
    name: 'Tony Stark',
    role: 'Neurology Consultation',
    text: 'Medicare feels like a premium SaaS dashboard. The AI health hub translated my complex lipid levels in seconds. Brilliant telemetry integration with video consultations!',
    rating: 5,
    avatar: 'TS'
  },
  {
    name: 'Peter Parker',
    role: 'Pediatric Care Parent',
    text: 'My child was admitted to the general ward wing, and the live bed allocation system kept my mind at complete peace. The billing is highly transparent.',
    rating: 5,
    avatar: 'PP'
  }
];

const Testimonials = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % REVIEWS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setActiveIndex(prev => (prev - 1 + REVIEWS.length) % REVIEWS.length);
  };

  const handleNext = () => {
    setActiveIndex(prev => (prev + 1) % REVIEWS.length);
  };

  const active = REVIEWS[activeIndex];

  return (
    <div className="relative max-w-xl mx-auto bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-8 rounded-3xl border border-white/40 dark:border-slate-800/40 shadow-premium relative">
      <Quote className="absolute top-4 right-6 w-12 h-12 text-sky-100 dark:text-slate-800 opacity-60" />
      
      <div className="space-y-6 select-none animate-in fade-in duration-300">
        <div className="flex gap-1 text-amber-500">
          {[...Array(active.rating)].map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-current" />
          ))}
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-350 leading-relaxed italic">
          "{active.text}"
        </p>

        <div className="flex items-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
          <div className="w-9 h-9 rounded-full bg-sky-100 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400 font-bold flex items-center justify-center text-xs">
            {active.avatar}
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">{active.name}</div>
            <div className="text-[10px] text-slate-400 font-semibold">{active.role}</div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="absolute bottom-6 right-6 flex gap-2">
        <button 
          onClick={handlePrev}
          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-450 hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button 
          onClick={handleNext}
          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-455 hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Testimonials;
