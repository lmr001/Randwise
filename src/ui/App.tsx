import { useCallback, useEffect, useMemo, useState } from 'react';
import { personalizePurchases } from '../data/personalize.ts';
import { blackFriday, periods, purchases } from '../data/sample.ts';
import { reloadRandwise, useAppUpdate } from './appUpdate.ts';
import { Dashboard } from './Dashboard.tsx';
import { readCustomerName, saveCustomerName } from './preferences.ts';
import { Welcome } from './Welcome.tsx';

export function App({ datasetSeed }: { datasetSeed: number }) {
  const profilePurchases = useMemo(() => personalizePurchases(purchases, datasetSeed), [datasetSeed]);
  const [name, setName] = useState(readCustomerName);
  const [showWelcome, setShowWelcome] = useState(false);
  const updateAvailable = useAppUpdate();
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

  return (
    <>
      {!showWelcome && updateAvailable && (
        <div className="release-notice">
          <span role="status">A Randwise update is ready.</span>
          <button className="btn btn-ghost" type="button" onClick={reloadRandwise}>Reload to update</button>
        </div>
      )}
      {showWelcome
        ? <Welcome initialName={name} purchases={profilePurchases} onContinue={openDashboard} onDismiss={() => setShowWelcome(false)} />
        : <Dashboard purchases={profilePurchases} periods={periods} spendingEvent={blackFriday}
            customer={{ firstName: name }} onRestart={restartWelcome} />}
    </>
  );
}
