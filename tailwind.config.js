/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#000000',
        void: '#090B0E',
        card: {
          DEFAULT: '#11141A',
          elevated: '#161A22',
          border: '#1F242D',
        },
        brand: {
          cyan: '#00F0FF',
          cyanHover: '#00DFC0',
          cyanMuted: 'rgba(0, 240, 255, 0.15)',
          yellow: 'var(--color-brand-yellow, #f0b90b)',
          yellowHover: 'var(--color-brand-yellow-hover, #d99b00)',
          dark: '#0b0e14',
          surface: '#151a24',
          elevated: '#1f2633',
        },
        slate: {
          text: '#848E9C',
        },
        trade: {
          green: '#0ECB81',
          greenHover: '#0b9e65',
          red: '#F6465D',
          redHover: '#c93346',
        },
        bg: {
          base: 'var(--color-bg-base)',
          panel: 'var(--color-bg-panel)',
          hover: 'var(--color-bg-hover)',
        },
        text: {
          primary: 'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          muted: '#848E9C',
          accent: 'var(--color-brand-text-accent, #00F0FF)',
        },
        border: {
          DEFAULT: '#1F242D',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Roboto Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
