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
        brand: {
          cyan: 'var(--color-brand-cyan, #00f0ff)',
          cyanHover: 'var(--color-brand-cyan-hover, #00dfc0)',
          cyanMuted: 'var(--color-brand-cyan-muted, rgba(0, 240, 255, 0.15))',
          yellow: 'var(--color-brand-yellow, #f0b90b)',
          yellowHover: 'var(--color-brand-yellow-hover, #d99b00)',
          dark: '#0b0e14',
          surface: '#151a24',
          elevated: '#1f2633',
        },
        trade: {
          green: 'var(--color-trade-green, #0ecb81)',
          greenHover: 'var(--color-trade-green-hover, #0b9e65)',
          red: 'var(--color-trade-red, #f6465d)',
          redHover: 'var(--color-trade-red-hover, #c93346)',
        },
        bg: {
          base: 'var(--color-bg-base)',
          panel: 'var(--color-bg-panel)',
          hover: 'var(--color-bg-hover)',
        },
        text: {
          primary: 'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          muted: 'var(--color-text-muted)',
          accent: 'var(--color-brand-text-accent, #f0b90b)',
        },
        border: {
          DEFAULT: 'var(--color-border)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'BinancePlex', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
