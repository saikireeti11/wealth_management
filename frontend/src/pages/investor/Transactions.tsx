import { useState, useEffect, useMemo } from 'react';
import Table from '../../components/ui/Table';
import StatusBadge from '../../components/ui/StatusBadge';
import investorService from '../../services/investorService';
import { formatCurrency, formatDate } from '../../utils/helpers';

const FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'BUY', label: 'Buy' },
  { key: 'SELL', label: 'Sell' },
];

export default function InvestorTransactions() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');

  useEffect(() => {
    const fetchTxns = async () => {
      setLoading(true);
      try {
        const result = await investorService.getTransactions();
        setData(result);
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchTxns();
  }, []);

  const buyCount = data?.transactions?.filter((t) => t.transaction_type === 'BUY').length || 0;
  const sellCount = data?.transactions?.filter((t) => t.transaction_type === 'SELL').length || 0;

  const filteredTransactions = useMemo(() => {
    if (!data?.transactions) return [];
    if (activeFilter === 'ALL') return data.transactions;
    return data.transactions.filter((t) => t.transaction_type === activeFilter);
  }, [data, activeFilter]);

  const columns = [
    { header: 'Stock', render: (row) => (
      <div>
        <p className="font-medium text-[var(--text-primary)]">{row.stock_symbol}</p>
        <p className="text-xs text-gray-500 ">{row.stock_name}</p>
      </div>
    )},
    { header: 'Type', render: (row) => <StatusBadge status={row.transaction_type} type="transaction" /> },
    { header: 'Quantity', render: (row) => row.quantity },
    { header: 'Price/Share', render: (row) => formatCurrency(row.price_per_share) },
    { header: 'Total', render: (row) => (
      <span className={`font-semibold ${row.transaction_type === 'BUY' ? 'text-success' : 'text-danger'}`}>
        {formatCurrency(row.total_amount)}
      </span>
    )},
    { header: 'Date', render: (row) => formatDate(row.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Transactions</h2>
        {data && (
          <p className="text-sm text-gray-500  mt-1">
            {data.totalTransactions} transactions • Buy: {formatCurrency(data.totalBuyAmount)} • Sell: {formatCurrency(data.totalSellAmount)}
          </p>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 bg-[var(--bg-secondary)] rounded-lg p-1 w-fit border border-[var(--border-color)] animate-fade-in-down">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveFilter(key)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
              activeFilter === key
                ? 'bg-[var(--bg-card)] text-primary shadow-sm'
                : 'text-gray-500  hover:text-[var(--text-primary)]'
            }`}
          >
            {label}
            {data && key === 'ALL' && (
              <span className="ml-1.5 text-xs opacity-60">({data.totalTransactions})</span>
            )}
            {data && key === 'BUY' && (
              <span className="ml-1.5 text-xs opacity-60">({buyCount})</span>
            )}
            {data && key === 'SELL' && (
              <span className="ml-1.5 text-xs opacity-60">({sellCount})</span>
            )}
          </button>
        ))}
      </div>

      <Table
        columns={columns}
        data={filteredTransactions}
        key={activeFilter}
        loading={loading}
        emptyTitle={`No ${activeFilter === 'ALL' ? '' : activeFilter.toLowerCase() + ' '}transactions`}
        emptyDescription="Your transaction history will appear here."
      />
    </div>
  );
}
