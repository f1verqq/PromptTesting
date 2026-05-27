/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Coral/orange accent — Anthropic-adjacent warmth
        coral: {
          50:  '#fff4ed',
          100: '#ffe6d5',
          200: '#fecba8',
          300: '#fda672',
          400: '#fb7a3a',
          500: '#f95a14',
          600: '#ea3d09',
          700: '#c22c09',
          800: '#9a2410',
          900: '#7c2010',
        },
      },
      fontFamily: {
        sans: [
          'Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI',
          'Roboto', 'sans-serif',
        ],
        mono: ['JetBrains Mono', 'Fira Code', 'Menlo', 'Monaco', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'glow-coral': 'radial-gradient(ellipse at top, rgba(249,90,20,0.15) 0%, transparent 60%)',
      },
      boxShadow: {
        'glow-sm':  '0 0 12px rgba(249,90,20,0.25)',
        'glow-md':  '0 0 24px rgba(249,90,20,0.3)',
        'card':     '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)',
        'card-hover': '0 4px 16px rgba(0,0,0,0.5)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in':    'fadeIn 0.2s ease-out',
        'slide-up':   'slideUp 0.2s ease-out',
      },
      keyframes: {
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
};
