import type { getSpending } from '../domain/spending.ts';
import { CategoryIcon, Icon } from './Icon.tsx';
import { rand, ratio } from './format.ts';

type Spending = ReturnType<typeof getSpending>;

function ComparisonNote({ comparison }: { comparison: Spending['comparison'] }) {
  switch (comparison.kind) {
    case 'unavailable':
      return <p>No data for the previous month</p>;
    case 'zero-baseline':
      return <p>No spending in {comparison.periodLabel}. Percentage change is unavailable.</p>;
    case 'both-zero':
      return <p>No spending in either month</p>;
    case 'percentage': {
      const { fraction, periodLabel } = comparison;
      const direction = fraction === 0 ? 'neutral' : fraction < 0 ? 'down' : 'up';
      return (
        <p>
          <span className="change"><Icon name={direction} size={15} />
            {fraction === 0 ? 'No change' : `${ratio(Math.abs(fraction))} ${fraction < 0 ? 'less' : 'more'}`}
          </span>
          <span>vs {periodLabel}</span>
        </p>
      );
    }
  }
}

export function Summary({ spending }: { spending: Spending }) {
  const category = spending.categories[0];

  return (
    <div className="summary-grid" aria-label="Spending summary">
      <article className="summary-card summary-primary">
        <div className="metric-label"><span className="metric-icon"><Icon name="wallet" /></span>Total spent</div>
        <strong className="metric-value">{rand(spending.cents)}</strong>
        <ComparisonNote comparison={spending.comparison} />
      </article>
      <article className="summary-card">
        <div className="metric-label"><span className="metric-icon"><Icon name="ledger" /></span>Purchases</div>
        <strong className="metric-value">{spending.ledger.length}</strong>
        <p>In this period</p>
      </article>
      <article className="summary-card">
        <div className="metric-label"><span className="metric-icon"><Icon name="category" /></span>Top category</div>
        <strong className="metric-value category-value">{category?.label ?? 'None'}</strong>
        <p>{category ? `${ratio(category.share)} of total spend` : 'No purchases this period'}</p>
      </article>
    </div>
  );
}

export function Categories({ categories, selected, onSelect }: {
  categories: Spending['categories'];
  selected: string;
  onSelect: (label: string) => void;
}) {
  return (
    <section className="panel categories-panel" aria-labelledby="categories-title">
      <div className="panel-heading"><div><h2 id="categories-title">By category</h2><p>Share of total spending</p></div></div>
      {categories.length === 0 ? <p className="muted">No spending to display.</p> : (
        <ul className="category-list">
          {categories.map(({ label, cents, share }) => (
            <li key={label}>
              <button type="button" className="category-row" aria-controls="transactions" aria-pressed={selected === label} onClick={() => onSelect(label)}>
                <CategoryIcon category={label} />
                <span className="category-details">
                  <span className="category-line"><strong>{label}</strong><strong>{rand(cents)}</strong></span>
                  <span className="share-line">
                    <span className="share-track" aria-hidden="true"><span style={{ width: `${share * 100}%` }} /></span>
                    <small>{ratio(share)}</small>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
