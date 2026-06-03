/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['IBM Plex Sans', 'system-ui', 'sans-serif'],
      },
      colors: {
        canvas: {
          950: '#0a0a0f',
          900: '#0f0f1a',
          850: '#13131f',
          800: '#161625',
          700: '#1e1e30',
          600: '#252540',
        },
        accent: {
          cyan: '#00d4ff',
          purple: '#8b5cf6',
          green: '#00ff88',
          orange: '#ff6b35',
          pink: '#ff2d78',
        },
        border: {
          subtle: 'rgba(255,255,255,0.06)',
          mid: 'rgba(255,255,255,0.12)',
          bright: 'rgba(255,255,255,0.2)',
        }
      },
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(0,212,255,0.3)',
        'glow-purple': '0 0 20px rgba(139,92,246,0.3)',
        'glow-green': '0 0 20px rgba(0,255,136,0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'scan': 'scan 2s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        }
      }
    },
  },
  plugins: [],
}
