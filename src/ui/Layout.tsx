import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Icon } from './Icon.tsx';

function Brand() {
  return <a className="brand" href="#overview"><img src="/daymark.svg" width="36" height="36" alt="" />Daymark</a>;
}

function Navigation({ label, active }: { label: string; active: string }) {
  return (
    <nav aria-label={label} className="section-links">
      <a href="#overview" aria-current={active === 'overview' ? 'location' : undefined}><Icon name="overview" />Overview</a>
      <a href="#transactions" aria-current={active === 'transactions' ? 'location' : undefined}><Icon name="ledger" />Transactions</a>
    </nav>
  );
}

function SampleBadge() {
  return <span className="sample-badge"><span aria-hidden="true" />Sample data</span>;
}

export function Layout({ children }: { children: ReactNode }) {
  const getActive = () => location.hash === '#transactions' ? 'transactions' : 'overview';
  const [active, setActive] = useState(getActive);

  useEffect(() => {
    const update = () => setActive(getActive());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <aside className="sidebar">
        <Brand />
        <Navigation label="Dashboard sections" active={active} />
        <div className="profile">
          <span className="profile-initials" aria-hidden="true">NM</span>
          <div><strong>Nandi Mokoena</strong><small>Demo customer</small></div>
        </div>
      </aside>
      <div className="workspace">
        <header className="workspace-header">
          <div className="topbar">
            <span className="topbar-title">Spending insights</span>
            <div className="mobile-brand"><Brand /></div>
            <SampleBadge />
          </div>
          <div className="mobile-nav"><Navigation label="Dashboard sections" active={active} /></div>
        </header>
        <main id="main" tabIndex={-1} className="content">{children}</main>
      </div>
    </>
  );
}
