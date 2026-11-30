import { useState, type CSSProperties } from 'react';
import type { Purchase } from '../domain/spending.ts';
import { Icon } from './Icon.tsx';
import { rand } from './format.ts';

const categories = ['Groceries', 'Transport', 'Dining'] as const;
const slipsPerCategory = 3;

interface SorterProps {
  purchases: readonly Purchase[];
  sorting: boolean;
}

export function ReceiptSorter({ purchases, sorting }: SorterProps) {
  const [settled, setSettled] = useState<ReadonlySet<string>>(new Set());
  const groups = categories.map(category => purchases.filter(slip => slip.category === category).slice(0, slipsPerCategory));
  const queue = Array.from({ length: slipsPerCategory }, (_, index) =>
    groups.flatMap(group => group.slice(index, index + 1)),
  ).flat();

  function settle(id: string) {
    setSettled(previous => new Set([...previous, id]));
  }

  return (
    <div className="slip-stage" data-sorting={sorting} aria-hidden="true">
      <div className="sort-status">
        <span><i /> Receipt sorter</span>
        <span data-testid="sort-progress">{sorting ? `${settled.size} / ${queue.length} sorted` : `${queue.length} sample slips`}</span>
      </div>
      <div className="sort-machine">
        <div className="slip-funnel"><Icon name="funnel" size={53} /></div>
        {queue.map((slip, index) => {
          const lane = categories.findIndex(category => category === slip.category);
          const depth = Math.floor(index / categories.length);
          const timing = {
            '--launch-delay': `${200 + index * 370}ms`,
            '--lane-position': `${(lane + 0.5) * 100 / categories.length}%`,
            '--lane-shift': `${(1 - lane) * 100 / categories.length}cqw`,
            '--slip-depth': depth,
          } as CSSProperties;

          return (
            <div className="sort-route" style={timing} key={slip.id}>
              <div className="startup-slip">
                <span>{slip.merchant}</span>
                <strong>{rand(slip.cents)}</strong>
              </div>
              {sorting && (
                <span className="funnel-amount" onAnimationEnd={() => settle(slip.id)}>{rand(slip.cents)}</span>
              )}
            </div>
          );
        })}
        <div className="slip-results">
          {categories.map((category, lane) => {
            const received = groups[lane].filter(slip => settled.has(slip.id));
            return (
              <div className="slip-destination" key={category} data-lane={lane}>
                <span>{category}</span>
                <strong key={received.length}>{rand(received.reduce((total, slip) => total + slip.cents, 0))}</strong>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
