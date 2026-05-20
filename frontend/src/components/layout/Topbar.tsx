'use client';

import { RefreshCw, Search } from 'lucide-react';

type TopbarProps = {
  investorId: string;
  setInvestorId: (value: string) => void;
  onRefresh: () => void;
  loading: boolean;
};

export function Topbar({ investorId, setInvestorId, onRefresh, loading }: TopbarProps) {
  return (
    <header className="topbar">
      <div>
        <h1>Portfolio Command Center</h1>
        <p>Traceable analytics across equity, mutual funds and real estate.</p>
      </div>

      <div className="toolbar">
        <input value={investorId} onChange={(event) => setInvestorId(event.target.value)} placeholder="Unified investor ID" />
        <button className="btn" onClick={onRefresh} disabled={loading}>
          <Search size={16} />
          {loading ? 'Loading' : 'Load'}
        </button>
        <button className="btn secondary" onClick={onRefresh}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>
    </header>
  );
}
