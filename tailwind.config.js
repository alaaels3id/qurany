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
        // Primary brand: rich gold/amber for luxury Quran feel
        brand: {
          50:  '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
          950: '#451a03',
        },
        // Emerald accent kept for live/online indicators
        emerald: {
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
        },
        // Deep luxury dark palette
        dark: {
          bg:        '#080a0e',   // near-black base
          card:      '#0e1117',   // card surfaces
          cardHover: '#141820',   // hover state
          elevated:  '#1a2030',   // elevated panels
          sidebar:   '#060810',   // deep sidebar
          player:    '#0c0f16',   // player bar
          border:    'rgba(245,158,11,0.12)', // gold-tinted border
          text:      '#f0e6d3',   // warm white
          muted:     '#8b8070',   // muted warm gray
        },
      },
      fontFamily: {
        amiri:   ['"Amiri"',   'serif'],
        cairo:   ['"Cairo"',   'sans-serif'],
        tajawal: ['"Tajawal"', 'sans-serif'],
        sans:    ['"Tajawal"', '"Cairo"', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'aurora': 'radial-gradient(ellipse 80% 60% at 50% -20%, rgba(245,158,11,0.15) 0%, transparent 60%), radial-gradient(ellipse 40% 40% at 80% 20%, rgba(16,185,129,0.07) 0%, transparent 50%)',
        'gold-radial': 'radial-gradient(circle at center, rgba(245,158,11,0.15), transparent 70%)',
        'card-shine': 'linear-gradient(135deg, rgba(245,158,11,0.05) 0%, transparent 50%, rgba(245,158,11,0.03) 100%)',
      },
      animation: {
        'aurora-shift': 'aurora-shift 12s ease-in-out infinite alternate',
        'wave':         'wave 1.2s ease-in-out infinite',
        'glow-pulse':   'glow-pulse 3s ease-in-out infinite',
        'slide-up':     'slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in':      'fade-in 0.25s ease-out',
        'spin-slow':    'spin 8s linear infinite',
      },
      keyframes: {
        'aurora-shift': {
          '0%':   { transform: 'translate(0%, 0%) scale(1)' },
          '33%':  { transform: 'translate(3%, -5%) scale(1.05)' },
          '66%':  { transform: 'translate(-3%, 3%) scale(0.97)' },
          '100%': { transform: 'translate(2%, -2%) scale(1.02)' },
        },
        wave: {
          '0%, 100%': { height: '5px' },
          '50%':      { height: '20px' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 12px rgba(245,158,11,0.3)' },
          '50%':      { boxShadow: '0 0 28px rgba(245,158,11,0.6)' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
      },
      boxShadow: {
        'gold-sm':  '0 0 12px rgba(245,158,11,0.25)',
        'gold-md':  '0 0 24px rgba(245,158,11,0.35)',
        'gold-lg':  '0 0 48px rgba(245,158,11,0.3)',
        'inner-gold': 'inset 0 1px 0 rgba(245,158,11,0.15)',
      },
    },
  },
  plugins: [],
}
