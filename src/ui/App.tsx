import { useCallback, useEffect, useState } from 'react';
import { periods, purchases } from '../data/sample.ts';
import { Dashboard } from './Dashboard.tsx';
import { readCustomerName, saveCustomerName } from './preferences.ts';
import { Welcome } from './Welcome.tsx';

const sampleSlips = purchases.slice(0, 3);

export function App() {
  const [name, setName] = useState(readCustomerName);
  const [justWelcomed, setJustWelcomed] = useState(false);

  const openDashboard = useCallback((firstName: string) => {
    saveCustomerName(firstName);
    setName(firstName);
    setJustWelcomed(true);
  }, []);

  useEffect(() => {
    if (justWelcomed) document.getElementById('main')?.focus({ preventScroll: true });
  }, [justWelcomed]);

  return name
    ? <Dashboard purchases={purchases} periods={periods} customer={{ firstName: name }} />
    : <Welcome slips={sampleSlips} onContinue={openDashboard} />;
}
