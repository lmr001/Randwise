import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { purchases, periods } from './data/sample.ts';
import { Dashboard } from './ui/Dashboard.tsx';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('Dashboard mounting element is missing.');

createRoot(root).render(
  <StrictMode>
    <Dashboard purchases={purchases} periods={periods} />
  </StrictMode>,
);
