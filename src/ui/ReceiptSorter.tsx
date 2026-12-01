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
      <div className="sort-machine">
        {queue.map((slip, index) => {
          const lane = categories.findIndex(category => category === slip.category);
          const depth = Math.floor(index / categories.length);
          const sourceLane = (lane + depth + 1) % categories.length;
          const timing = {
            '--launch-delay': `${235 + index * 420}ms`,
            '--source-position': `${(sourceLane + 0.5) * 100 / categories.length}%`,
            '--destination-offset': `${(lane - sourceLane) * 100 / categories.length}cqw`,
            '--slip-depth': depth,
          } as CSSProperties;

          return (
            <div className="sort-route" style={timing} key={slip.id}>
              <div className="startup-slip" onAnimationEnd={() => settle(slip.id)}>
                <span>{slip.merchant}</span>
                <strong>{rand(slip.cents)}</strong>
              </div>
            </div>
          );
        })}
        {sorting && queue.length > 0 && settled.size === queue.length && (
          <div className="sort-success">
            <svg className="sort-rays" viewBox="0 0 100 100" fill="none" aria-hidden="true">
              <path d="M50 5v10m0 70v10M5 50h10m70 0h10M18 18l7 7m50 50 7 7m0-64-7 7M25 75l-7 7" />
            </svg>
            <div className="sort-success-badge"><Icon name="thumbsUp" size={29} /></div>
          </div>
        )}
        <div className="slip-results">
          {categories.map((category, lane) => {
            const received = groups[lane].filter(slip => settled.has(slip.id));
            return (
              <div className="slip-destination" key={category} data-lane={lane} data-received={received.length > 0}>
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
