import { Component, type ReactNode } from 'react';
import { reloadRandwise } from './appUpdate.ts';

export class ChartBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div className="chart-recovery">
        <p role="status">The chart couldn’t load. Weekly totals and transactions are still available.</p>
        <button className="btn btn-ghost" type="button" onClick={reloadRandwise}>Reload Randwise</button>
      </div>
    );
  }
}
