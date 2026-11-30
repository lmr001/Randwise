import { useCallback, useEffect, useMemo, useState } from 'react';
import { personalizePurchases } from '../data/personalize.ts';
import { blackFriday, periods, purchases } from '../data/sample.ts';
import { Dashboard } from './Dashboard.tsx';
import { readCustomerName, saveCustomerName } from './preferences.ts';
import { Welcome } from './Welcome.tsx';

export function App({ datasetSeed }: { datasetSeed: number }) {
  const profilePurchases = useMemo(() => personalizePurchases(purchases, datasetSeed), [datasetSeed]);
  const [name, setName] = useState(readCustomerName);
  const [showWelcome, setShowWelcome] = useState(!name);
  const [justWelcomed, setJustWelcomed] = useState(false);

  const openDashboard = useCallback((firstName: string) => {
    saveCustomerName(firstName);
    setName(firstName);
    setShowWelcome(false);
    setJustWelcomed(true);
  }, []);

  useEffect(() => {
    if (justWelcomed) document.getElementById('main')?.focus({ preventScroll: true });
  }, [justWelcomed]);

  function restartWelcome() {
    window.history.replaceState(null, '', '#overview');
    window.scrollTo(0, 0);
    setJustWelcomed(false);
    setShowWelcome(true);
  }

  return showWelcome
    ? <Welcome initialName={name} slips={profilePurchases.slice(0, 3)} onContinue={openDashboard} />
    : <Dashboard purchases={profilePurchases} periods={periods} spendingEvent={blackFriday}
        customer={{ firstName: name }} onRestart={restartWelcome} />;
}
