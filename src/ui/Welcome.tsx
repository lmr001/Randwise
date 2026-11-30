import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Purchase } from '../domain/spending.ts';
import { CategoryIcon, Icon } from './Icon.tsx';
import { SiteFooter } from './SiteFooter.tsx';
import { rand } from './format.ts';

const sortingDuration = 5000;

interface WelcomeProps {
  initialName: string;
  slips: readonly Purchase[];
  onContinue: (name: string) => void;
}

export function Welcome({ initialName, slips, onContinue }: WelcomeProps) {
  const [name, setName] = useState(initialName);
  const heading = useRef<HTMLHeadingElement>(null);
  const [sorting, setSorting] = useState(false);

  useEffect(() => {
    if (initialName) heading.current?.focus({ preventScroll: true });
  }, [initialName]);

  useEffect(() => {
    if (!sorting) return;
    const timer = window.setTimeout(() => onContinue(name.trim()), sortingDuration);
    return () => window.clearTimeout(timer);
  }, [name, onContinue, sorting]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const firstName = name.trim();
    if (!firstName || sorting) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onContinue(firstName);
    } else {
      setSorting(true);
    }
  }

  return (
    <div className="welcome-shell">
      <main className="welcome-screen">
        <div className="welcome-card">
          <div className="welcome-brand">
            <img src="/daymark.svg" alt="" width="36" height="36" /> Randwise
          </div>
          <div className="welcome-copy">
            <h1 ref={heading} tabIndex={-1}>Welcome to Randwise</h1>
            <p>See where your money goes, one purchase at a time.</p>
          </div>

          <div className="slip-stage" data-sorting={sorting} aria-hidden="true">
            <div className="slip-feed">
              {slips.map(slip => (
                <div className="startup-slip" key={slip.id}>
                  <CategoryIcon category={slip.category} />
                  <span>{slip.merchant}</span>
                  <strong>{rand(slip.cents)}</strong>
                </div>
              ))}
            </div>
            <div className="slip-funnel"><Icon name="funnel" size={50} /></div>
            <div className="slip-results">
              {slips.map(slip => (
                <div className="slip-destination" key={slip.id}>
                  <span>{slip.category}</span>
                  <strong>{rand(slip.cents)}</strong>
                </div>
              ))}
            </div>
          </div>

          <form className="welcome-form" onSubmit={submit}>
            <label htmlFor="startup-name">What should we call you?</label>
            <input className="input" id="startup-name" autoComplete="given-name" maxLength={40}
              required pattern={'.*\\S.*'} value={name} readOnly={sorting}
              onChange={event => setName(event.target.value)} />
            <button className="btn btn-primary" type="submit" aria-disabled={sorting}>
              {sorting ? 'Opening Randwise…' : 'Continue'}
            </button>
            <p role="status">{sorting ? 'Organising sample purchases by category.' : 'Your name is saved on this device.'}</p>
          </form>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
