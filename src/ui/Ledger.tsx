import { useRef, useState } from 'react';
import type { Purchase } from '../domain/spending.ts';
import { dayAndMonth, rand } from './format.ts';
import { CategoryIcon, Icon } from './Icon.tsx';

const pageSize = 6;

interface LedgerProps {
  filterKey: string;
  weekLabel?: string;
  results: readonly Purchase[];
  total: number;
  categories: readonly string[];
  category: string;
  search: string;
  onCategory: (value: string) => void;
  onSearch: (value: string) => void;
  onClear: () => void;
}

export function Ledger({ filterKey, weekLabel, results, total, categories, category, search, onCategory, onSearch, onClear }: LedgerProps) {
  const [pagination, setPagination] = useState({ filterKey, page: 0 });
  const pageCount = Math.ceil(results.length / pageSize);
  if (pagination.filterKey !== filterKey) setPagination({ filterKey, page: 0 });
  const page = pagination.filterKey === filterKey ? pagination.page : 0;
  const start = page * pageSize;
  const displayed = results.slice(start, start + pageSize);
  const hasFilters = Boolean(category || search || weekLabel);
  const searchInput = useRef<HTMLInputElement>(null);

  function clearFilters() {
    onClear();
    searchInput.current?.focus();
  }

  return (
    <section className="panel ledger-panel" id="transactions" tabIndex={-1} aria-labelledby="ledger-title">
      <div className="panel-heading ledger-heading">
        <div>
          <h2 id="ledger-title">Transactions</h2>
          <p role="status">{results.length} of {total} purchases</p>
          {weekLabel && <p>Week: {weekLabel}</p>}
        </div>
        <div className="ledger-controls">
          <div className="search-control">
            <label className="sr-only" htmlFor="search">Search merchants</label>
            <Icon name="search" size={17} />
            <input ref={searchInput} id="search" className="input" type="search" value={search} placeholder="Search merchants"
              onChange={(event) => onSearch(event.target.value)} />
          </div>
          <label className="sr-only" htmlFor="category">Category</label>
          <select id="category" className="select" value={category} onChange={(event) => onCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((label) => <option key={label}>{label}</option>)}
          </select>
          {hasFilters && <button className="btn btn-ghost clear-button" type="button" onClick={clearFilters}>Clear filters</button>}
        </div>
      </div>
      {displayed.length === 0 ? (
        <div className="ledger-empty">
          <p><strong>{hasFilters ? 'No matching purchases' : 'No purchases this period'}</strong></p>
          <p>{hasFilters ? 'Change or clear your filters.' : 'Choose another period to view its purchases.'}</p>
        </div>
      ) : (
        <>
          <table className="table" aria-label="Purchases">
            <thead><tr>
              <th scope="col">Merchant</th><th scope="col" className="desktop-cell">Category</th>
              <th scope="col" className="desktop-cell">Date</th><th scope="col" className="amount">Amount</th>
            </tr></thead>
            <tbody>{displayed.map((purchase) => (
              <tr key={purchase.id}>
                <th scope="row"><div className="merchant">
                  <CategoryIcon category={purchase.category} />
                  <span>{purchase.merchant}<small className="mobile-meta">{purchase.category} · {dayAndMonth(purchase.date)}</small></span>
                </div></th>
                <td className="desktop-cell muted">{purchase.category}</td>
                <td className="desktop-cell muted"><time dateTime={purchase.date}>{dayAndMonth(purchase.date)}</time></td>
                <td className="amount">{rand(purchase.cents)}</td>
              </tr>
            ))}</tbody>
          </table>
          {pageCount > 1 && <nav className="pagination" aria-label="Transaction pages">
            <span role="status">{start + 1}–{start + displayed.length} of {results.length}</span>
            <div>
              <button type="button" className="btn" disabled={page === 0}
                onClick={() => setPagination({ filterKey, page: page - 1 })}>Previous</button>
              <button type="button" className="btn" disabled={page + 1 >= pageCount}
                onClick={() => setPagination({ filterKey, page: page + 1 })}>Next</button>
            </div>
          </nav>}
        </>
      )}
    </section>
  );
}
