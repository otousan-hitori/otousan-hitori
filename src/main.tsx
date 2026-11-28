import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { initSync } from './sync';
import './index.css';

// Phase 2: when Supabase env vars are set, start auth + data sync.
// No-op (fully standalone local app) when they are not.
initSync();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// PWA: register the service worker stub in production builds.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // service worker is optional; ignore failures
    });
  });
}
