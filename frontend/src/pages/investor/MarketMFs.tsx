import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, Loader2, TrendingUp, Shield, Activity } from 'lucide-react';
import Table from '../../components/ui/Table';
import investorService from '../../services/investorService';
import { formatCurrency } from '../../utils/helpers';

const RISK_COLORS = {
  Low: 'text-emerald-600 bg-emerald-100  ',
  Moderate: 'text-yellow-600 bg-yellow-100  ',
  High: 'text-red-600 bg-red-100  ',
};

export default function MarketMFs() {
  const [mutualFunds, setMutualFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMFs = async () => {
      setLoading(true);
      try {
        const data = await investorService.getActiveMutualFunds();
        setMutualFunds(data.mutualFunds || []);
      } catch {
        setMutualFunds([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMFs();
  }, []);

  const filteredMFs = mutualFunds.filter(
    (mf) =>
      mf.fundName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mf.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mf.fundManager?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { header: 'Fund Name', render: (row) => (
      <div>
        <p className="font-semibold text-[var(--text-primary)]">{row.fundName}</p>
        <p className="text-xs text-gray-500 ">{row.fundManager || '—'}</p>
      </div>
    )},
    { header: 'Category', render: (row) => (
      <span className="text-xs font-medium text-gray-600 ">{row.category}</span>
    )},
    { header: 'NAV', render: (row) => (
      <span className="font-semibold text-[var(--text-primary)]">{formatCurrency(row.nav)}</span>
    )},
    { header: 'Risk', render: (row) => (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${RISK_COLORS[row.riskLevel] || 'text-gray-600 bg-gray-100'}`}>
        <Activity className="h-3 w-3" />
        {row.riskLevel}
      </span>
    )},
    { header: '1Y Return', render: (row) => (
      <span className={`font-semibold text-sm ${Number(row.returns1Y) >= 0 ? 'text-success' : 'text-danger'}`}>
        {Number(row.returns1Y) >= 0 ? '+' : ''}{Number(row.returns1Y).toFixed(2)}%
      </span>
    )},
    { header: 'Min. Invest', render: (row) => formatCurrency(row.minimumInvestment || 500) },
    {
      header: '',
      render: (row) => (
        <button
          onClick={() => navigate('/investor/buy-mf', { state: { mf: row } })}
          className="btn-primary inline-flex items-center gap-1.5 py-1.5 px-3 text-xs"
        >
          <ShoppingCart className="h-3 w-3" /> Invest
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent    border border-primary/10  p-6">
        <div className="relative">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <TrendingUp className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Market Mutual Funds</h2>
          </div>
          <p className="text-sm text-gray-500  ml-1">
            Browse and invest in top performing mutual funds
          </p>
        </div>
      </div>

      <div className="flex gap-3 items-center animate-fade-in-down">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 " />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search funds by name, category..."
            className="input-field pl-10"
          />
        </div>
      </div>

      <Table
        columns={columns}
        data={filteredMFs}
        loading={loading}
        emptyTitle={searchTerm ? 'No matching funds' : 'No mutual funds available'}
        emptyDescription={searchTerm ? 'Try a different search term.' : 'No mutual funds are available for investment right now.'}
      />
    </div>
  );
}
