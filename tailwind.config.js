/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        jarvis: {
          bg: '#0a0a0f',
          surface: '#0f1117',
          border: '#1a1f2e',
          accent: '#00d4ff',
          accent2: '#0099cc',
          green: '#00ff88',
          orange: '#ff6600',
          text: '#c8d6e5',
          muted: '#4a5568'
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 8s linear infinite',
        'orb-idle': 'orbIdle 4s ease-in-out infinite',
        'orb-listen': 'orbListen 1s ease-in-out infinite',
      },
      keyframes: {
        orbIdle: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.7' },
          '50%': { transform: 'scale(1.05)', opacity: '1' }
        },
        orbListen: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.9' },
          '50%': { transform: 'scale(1.15)', opacity: '1' }
        }
      }
    }
  },
  plugins: []
}
