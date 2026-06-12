/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0EA5E9',
          dark: '#0284C7',
        },
        secondary: {
          DEFAULT: '#2563EB',
          dark: '#1D4ED8',
        },
        accent: {
          DEFAULT: '#14B8A6',
          dark: '#0F766E',
        },
        medicalBg: {
          light: '#F8FAFC',
          dark: '#0F172A',
        },
        cardBg: {
          light: '#FFFFFF',
          dark: '#1E293B',
        },
        textPrimary: {
          light: '#0F172A',
          dark: '#F8FAFC',
        },
        textSecondary: {
          light: '#64748B',
          dark: '#94A3B8',
        },
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
      backgroundImage: {
        'medical-gradient': 'linear-gradient(135deg, #0EA5E9 0%, #2563EB 50%, #14B8A6 100%)',
        'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.7) 0%, rgba(255, 255, 255, 0.3) 100%)',
        'dark-glass-gradient': 'linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.3) 100%)',
      },
      boxShadow: {
        'premium': '0 4px 30px rgba(0, 0, 0, 0.03)',
        'premium-hover': '0 10px 40px rgba(14, 165, 233, 0.1)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
