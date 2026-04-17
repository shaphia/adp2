// src/components/PWAInstallPrompt.jsx
import { useState, useEffect } from 'react';

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Already installed as PWA — don't show
    if (window.matchMedia('(display-mode: standalone)').matches) return;
    // User previously dismissed
    if (localStorage.getItem('pwa-dismissed')) return;

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShow(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log('PWA install outcome:', outcome);
    setDeferredPrompt(null);
    setShow(false);
  };

  const handleDismiss = () => {
    setShow(false);
    localStorage.setItem('pwa-dismissed', 'true');
  };

  if (!show) return null;

  return (
    <div style={{
      position: 'fixed', bottom: '72px', left: '12px', right: '12px',
      background: '#1a0005', border: '1px solid #3a0010', borderRadius: '12px',
      padding: '14px 16px', display: 'flex', alignItems: 'center',
      gap: '12px', zIndex: 9999, boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
    }}>
      <span style={{ fontSize: '28px' }}>🍽️</span>
      <div style={{ flex: 1 }}>
        <div style={{ color: '#fff', fontWeight: 600, fontSize: '14px' }}>
          Install Smart Canteen
        </div>
        <div style={{ color: '#aaa', fontSize: '12px', marginTop: '2px' }}>
          Add to home screen for quick access
        </div>
      </div>
      <button onClick={handleInstall} style={{
        background: '#e11d48', color: '#fff', border: 'none',
        borderRadius: '8px', padding: '8px 14px', fontWeight: 600,
        fontSize: '13px', cursor: 'pointer'
      }}>
        Install
      </button>
      <button onClick={handleDismiss} style={{
        background: 'transparent', color: '#aaa', border: 'none',
        fontSize: '18px', cursor: 'pointer', padding: '4px'
      }}>
        ✕
      </button>
    </div>
  );
}