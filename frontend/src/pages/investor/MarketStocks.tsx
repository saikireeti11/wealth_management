import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, Loader2 } from 'lucide-react';
import Table from '../../components/ui/Table';
import investorService from '../../services/investorService';
import { formatCurrency } from '../../utils/helpers';

export default function MarketStocks() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStocks = async () => {
      setLoading(true);
      try {
        const data = await investorService.getActiveStocks();
        setStocks(data.stocks || []);
      } catch {
        setStocks([]);
      } finally {
        setLoading(false);
      }
    };
    fetchStocks();
  }, []);

  const filteredStocks = stocks.filter(
    (s) =>
      s.stock_symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.stock_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { header: 'Symbol', render: (row) => <span className="font-semibold">{row.stock_symbol}</span> },
    { header: 'Name', accessor: 'stock_name' },
    { header: 'Price', render: (row) => (
      <span className="font-semibold text-[var(--text-primary)]">{formatCurrency(row.current_price)}</span>
    )},
    {
      header: '',
      render: (row) => (
        <button
          onClick={() => navigate('/investor/buy')}
          className="btn-primary inline-flex items-center gap-1.5 py-1.5 px-3 text-xs"
        >
          <ShoppingCart className="h-3 w-3" /> Buy
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Market Stocks</h2>
        <p className="text-sm text-gray-500  mt-1">Browse all available stocks for trading</p>
      </div>

      <div className="flex gap-3 items-center animate-fade-in-down">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 " />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search stocks..."
            className="input-field pl-10"
          />
        </div>
      </div>

      <Table
        columns={columns}
        data={filteredStocks}
        loading={loading}
        emptyTitle={searchTerm ? 'No matching stocks' : 'No stocks available'}
        emptyDescription={searchTerm ? 'Try a different search term.' : 'No active stocks in the market right now.'}
      />
    </div>
  );
}
