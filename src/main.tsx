import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Suppress default React framework noise & DevTools notifications in browser console
if (typeof window !== 'undefined') {
  const originalWarn = console.warn.bind(console);
  console.warn = (...args: unknown[]) => {
    if (typeof args[0] === 'string') {
      const msg = args[0];
      if (
        msg.includes('React Router Future Flag Warning') ||
        msg.includes('React Router will begin wrapping state updates') ||
        msg.includes('Relative route resolution within Splat routes') ||
        msg.includes('UNSAFE_') ||
        msg.includes('React will try to recreate this component tree')
      ) {
        return;
      }
    }
    originalWarn(...args);
  };

  const originalLog = console.log.bind(console);
  console.log = (...args: unknown[]) => {
    if (typeof args[0] === 'string') {
      const msg = args[0];
      if (
        msg.includes('Download the React DevTools') ||
        msg.includes('react-devtools') ||
        msg.includes('[HMR]') ||
        msg.includes('vite:')
      ) {
        return;
      }
    }
    originalLog(...args);
  };

  const originalInfo = console.info.bind(console);
  console.info = (...args: unknown[]) => {
    if (typeof args[0] === 'string') {
      const msg = args[0];
      if (msg.includes('Download the React DevTools') || msg.includes('react-devtools')) {
        return;
      }
    }
    originalInfo(...args);
  };
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
