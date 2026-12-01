import type { Config } from 'tailwindcss';

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1.25rem', md: '2rem' }, screens: { '2xl': '1320px' } },
    extend: {
      colors: {
        brand: {
          navy: '#1B2A6B',
          royal: '#1E5BD8',
          gold: '#D4A017',
          'gold-text': '#8A6508',
          green: '#1FA33A',
          labayak: '#C9A24B',
          offwhite: '#F7F8FC',
          space: '#060B22',
          deep: '#0B1438',
        },
        // Semantic, theme-aware tokens (see src/styles/index.css)
        bg: v('bg'),
        surface: v('surface'),
        ink: v('ink'),
        muted: v('muted'),
        line: v('line'),
        accent: v('accent'),
        'accent-ink': v('accent-ink'),
      },
      fontFamily: {
        display: ['var(--font-display)'],
        sans: ['var(--font-body)'],
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(212,160,23,.55)',
        card: '0 10px 40px -12px rgba(11,20,56,.25)',
      },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        'marquee-rev': { from: { transform: 'translateX(-50%)' }, to: { transform: 'translateX(0)' } },
        pulseRing: { '0%': { transform: 'scale(.6)', opacity: '.9' }, '100%': { transform: 'scale(2.2)', opacity: '0' } },
        spinSlow: { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        marquee: 'marquee var(--marquee-duration, 40s) linear infinite',
        'marquee-rev': 'marquee-rev var(--marquee-duration, 40s) linear infinite',
        'pulse-ring': 'pulseRing 2.2s cubic-bezier(.2,.6,.3,1) infinite',
        'spin-slow': 'spinSlow 18s linear infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
