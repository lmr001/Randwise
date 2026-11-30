import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { purchases, periods, sampleCustomer } from './data/sample.ts';
import { Dashboard } from './ui/Dashboard.tsx';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('Dashboard mounting element is missing.');

createRoot(root).render(
  <StrictMode>
    <Dashboard purchases={purchases} periods={periods} customer={sampleCustomer} />
  </StrictMode>,
);

if (import.meta.env.PROD && window.isSecureContext && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('/service-worker.js').catch(error => {
    console.warn('Randwise offline setup could not start.', error);
  });
}
