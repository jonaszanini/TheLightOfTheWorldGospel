import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initAndroidUx, isNativeApp } from '@shared/platform-bridge.js';
import './styles/app.css';
import App from './App.jsx';

// Initialize Capacitor Android UX (safe-area vars, StatusBar, SplashScreen, Back button, Audio unlock).
initAndroidUx({
  statusBarColor: '#FAF5EA',
  darkIcons: true,
});

// Register offline-first PWA Service Worker on web hosts (never inside Capacitor native WebView).
if (
  typeof window !== 'undefined' &&
  !isNativeApp() &&
  'serviceWorker' in navigator &&
  (window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1')
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
      // Service worker registration is optional enhancement.
    });
  });
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
