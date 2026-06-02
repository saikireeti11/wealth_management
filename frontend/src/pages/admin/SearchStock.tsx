import { useState } from 'react';
import { Search, Eye, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Table from '../../components/ui/Table';
import StatusBadge from '../../components/ui/StatusBadge';
import adminService from '../../services/adminService';
import { formatCurrency } from '../../utils/helpers';

export default function SearchStock() {
  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!symbol && !name) return;
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const data = await adminService.searchStock({ symbol, name });
      setResults(data.stocks || []);
    } catch (err) {
      setResults([]);
      setError(err.response?.data?.message || 'No stocks found');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { header: 'Symbol', render: (row) => <span className="font-semibold">{row.stock_symbol}</span> },
    { header: 'Name', accessor: 'stock_name' },
    { header: 'Price', render: (row) => formatCurrency(row.current_price) },
    { header: 'Status', render: (row) => <StatusBadge status={row.isActive} /> },
    {
      header: 'Actions',
      render: (row) => (
        <button
          onClick={() => navigate(`/admin/stocks/details/${row.id}`)}
          className="p-1.5 rounded-lg text-gray-400  hover:text-primary hover:bg-primary/10 transition-colors"
          title="View Details"
        >
          <Eye className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Search Stock</h2>
        <p className="text-sm text-gray-500  mt-1">Search stocks by symbol or name</p>
      </div>

      <div className="card">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              placeholder="Search by symbol (e.g., RELIANCE)"
              className="input-field"
            />
          </div>
          <div className="flex-1">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Search by name"
              className="input-field"
            />
          </div>
          <button type="submit" className="btn-primary inline-flex items-center gap-2" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Search
          </button>
        </form>
      </div>

      {searched && !loading && (
        <Table
          columns={columns}
          data={results}
          loading={loading}
          emptyTitle={error || 'No stocks found'}
          emptyDescription="Try a different search term."
        />
      )}
    </div>
  );
}
