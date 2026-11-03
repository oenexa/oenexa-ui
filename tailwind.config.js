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
          yellow: '#fcd535',
          dark: '#1e2026',
        },
        trade: {
          green: '#0ecb81',
          greenHover: '#0b9e65',
          red: '#f6465d',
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
          muted: 'var(--color-text-muted)',
        },
        border: {
          DEFAULT: 'var(--color-border)',
        }
      },
      fontFamily: {
        sans: ['BinancePlex', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
