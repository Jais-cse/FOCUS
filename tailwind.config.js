/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        void: '#0a0a0a',
        panel: '#121212',
        card: '#161616',
        line: '#262626',
        signal: {
          DEFAULT: '#ef233c',
          hover: '#ff4757',
          dim: '#7a1424',
          glow: 'rgba(239, 35, 60, 0.35)',
        },
        ink: {
          DEFAULT: '#fafafa',
          muted: '#8a8a8a',
          faint: '#525252',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(239,35,60,0.25), 0 0 40px -8px rgba(239,35,60,0.45)',
        'glow-sm': '0 0 0 1px rgba(239,35,60,0.2), 0 0 18px -6px rgba(239,35,60,0.5)',
      },
      keyframes: {
        pulseRing: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.55 },
        },
        slideUp: {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        flashAlert: {
          '0%, 100%': { backgroundColor: 'rgba(239,35,60,0.15)' },
          '50%': { backgroundColor: 'rgba(239,35,60,0.4)' },
        },
      },
      animation: {
        pulseRing: 'pulseRing 1.6s ease-in-out infinite',
        slideUp: 'slideUp 0.25s ease-out',
        flashAlert: 'flashAlert 1s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
