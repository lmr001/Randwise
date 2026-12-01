import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Icon } from './Icon.tsx';
import { SiteFooter } from './SiteFooter.tsx';

function Brand() {
  return <a className="brand" href="#overview"><img src="/randwise.svg" width="36" height="36" alt="" />Randwise</a>;
}

function Navigation({ active, dock = false }: { active: string; dock?: boolean }) {
  return (
    <nav aria-label="Dashboard sections" className={dock ? "dock dock-md app-dock" : "section-links"}>
      <a href="#overview" aria-label="Overview" aria-current={active === 'overview' ? 'location' : undefined}><Icon name={dock ? "home" : "overview"} /><span>Overview</span></a>
      <a href="#transactions" aria-label="Transactions" aria-current={active === 'transactions' ? 'location' : undefined}><Icon name="ledger" /><span>Transactions</span></a>
    </nav>
  );
}

function SampleBadge() {
  return <span className="sample-badge"><span aria-hidden="true" />Sample data</span>;
}

export function Layout({ children, onRestart, personalised }: { children: ReactNode; onRestart: () => void; personalised: boolean }) {
  const welcomeAction = personalised ? 'Restart welcome' : 'Personalise demo';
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
      <div className="workspace" data-section={active}>
        <header className="workspace-header">
          <div className="topbar">
            <Brand />
            <div className="web-nav"><Navigation active={active} /></div>
            <div className="header-actions">
              <SampleBadge />
              <button className="btn btn-ghost restart-button" data-personalised={personalised} type="button" aria-label={welcomeAction}
                title={welcomeAction} onClick={onRestart}>
                <Icon name={personalised ? 'restart' : 'profile'} size={18} />
                <span>{personalised ? 'Restart' : 'Personalise'}</span>
              </button>
            </div>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="content">{children}</main>
        <SiteFooter />
        <div className="mobile-dock"><Navigation dock active={active} /></div>
      </div>
    </>
  );
}
