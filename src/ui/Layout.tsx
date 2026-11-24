import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Icon } from './Icon.tsx';

function Brand() {
  return <a className="brand" href="#overview"><img src="/daymark.svg" width="36" height="36" alt="" />Daymark</a>;
}

function Navigation({ active, dock = false }: { active: string; dock?: boolean }) {
  return (
    <nav aria-label="Dashboard sections" className={dock ? "dock dock-md app-dock" : "section-links"}>
      <a href="#overview" aria-current={active === 'overview' ? 'location' : undefined}><Icon name="overview" /><span>Overview</span></a>
      <a href="#transactions" aria-current={active === 'transactions' ? 'location' : undefined}><Icon name="ledger" /><span>Transactions</span></a>
    </nav>
  );
}

function SampleBadge() {
  return <span className="sample-badge"><span aria-hidden="true" />Sample data</span>;
}

export function Layout({ children }: { children: ReactNode }) {
  const getActive = () => location.hash === '#transactions' ? 'transactions' : 'overview';
  const [active, setActive] = useState(getActive);

  const pendingDestination = useRef(false);
  useEffect(() => {
    const update = () => {
      if (location.hash === '#main') return;
      pendingDestination.current = true;
      setActive(getActive());
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  useLayoutEffect(() => {
    if (!pendingDestination.current) return;
    pendingDestination.current = false;
    if (window.matchMedia('(max-width: 640px)').matches) {
      window.scrollTo(0, 0);
      document.getElementById(active)?.focus({ preventScroll: true });
    }
  }, [active]);

  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <aside className="sidebar">
        <Brand />
        <Navigation active={active} />
        <div className="profile">
          <span className="profile-initials" aria-hidden="true">NM</span>
          <div><strong>Nandi Mokoena</strong><small>Demo customer</small></div>
        </div>
      </aside>
      <div className="workspace" data-section={active}>
        <header className="workspace-header">
          <div className="topbar">
            <span className="topbar-title">Spending insights</span>
            <div className="mobile-brand"><Brand /></div>
            <SampleBadge />
          </div>
          <div className="mobile-nav"><Navigation active={active} /></div>
        </header>
        <main id="main" tabIndex={-1} className="content">{children}</main>
        <div className="mobile-dock"><Navigation dock active={active} /></div>
      </div>
    </>
  );
}
