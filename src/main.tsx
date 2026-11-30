import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App.tsx';
import { getOrCreateDatasetSeed } from './ui/preferences.ts';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('Dashboard mounting element is missing.');

createRoot(root).render(
  <StrictMode>
    <App datasetSeed={getOrCreateDatasetSeed()} />
  </StrictMode>,
);

if (import.meta.env.PROD && window.isSecureContext && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('/service-worker.js').catch(error => {
    console.warn('Randwise offline setup could not start.', error);
  });
}
