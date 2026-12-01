import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Purchase } from '../domain/spending.ts';
import { ReceiptSorter } from './ReceiptSorter.tsx';
import { SiteFooter } from './SiteFooter.tsx';

const welcomeDuration = 6500;

interface WelcomeProps {
  initialName: string;
  purchases: readonly Purchase[];
  onContinue: (name: string) => void;
  onDismiss: () => void;
}

export function Welcome({ initialName, purchases, onContinue, onDismiss }: WelcomeProps) {
  const [name, setName] = useState(initialName);
  const heading = useRef<HTMLHeadingElement>(null);
  const [sorting, setSorting] = useState(false);

  useEffect(() => {
    if (initialName) heading.current?.focus({ preventScroll: true });
  }, [initialName]);

  useEffect(() => {
    if (!sorting) return;
    const timer = window.setTimeout(() => onContinue(name.trim()), welcomeDuration);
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
            <img src="/randwise.svg" alt="" width="36" height="36" /> Randwise
          </div>
          <div className="welcome-copy">
            <h1 ref={heading} tabIndex={-1}>Welcome to Randwise</h1>
            <p>See where your money goes, one purchase at a time.</p>
          </div>

          <ReceiptSorter purchases={purchases} sorting={sorting} />

          <form className="welcome-form" onSubmit={submit}>
            <label htmlFor="startup-name">What should we call you?</label>
            <input className="input" id="startup-name" autoComplete="given-name" maxLength={40}
              required pattern={'.*\\S.*'} value={name} readOnly={sorting}
              onChange={event => setName(event.target.value)} />
            <button className="btn btn-primary" type="submit" aria-disabled={sorting}>
              {sorting ? 'Opening Randwise…' : 'Continue'}
            </button>
            <button className="btn btn-ghost" type="button"
              onClick={() => sorting ? onContinue(name.trim()) : onDismiss()}>
              {sorting ? 'Skip animation' : 'Back to demo'}
            </button>
            <p role="status">{sorting ? 'Organising sample purchases by category.' : 'Your name is saved on this device.'}</p>
          </form>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
