import { useState, useEffect } from 'react';
import Table from '../../components/ui/Table';
import StatusBadge from '../../components/ui/StatusBadge';
import investorService from '../../services/investorService';
import { formatCurrency, formatDate } from '../../utils/helpers';

export default function BuyTransactions() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTxns = async () => {
      setLoading(true);
      try {
        const result = await investorService.getBuyTransactions();
        setData(result);
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchTxns();
  }, []);

  const columns = [
    { header: 'Stock', render: (row) => (
      <div>
        <p className="font-medium text-[var(--text-primary)]">{row.stock_symbol}</p>
        <p className="text-xs text-gray-500 ">{row.stock_name}</p>
      </div>
    )},
    { header: 'Type', render: () => <StatusBadge status="BUY" type="transaction" /> },
    { header: 'Qty', render: (row) => row.quantity },
    { header: 'Price/Share', render: (row) => formatCurrency(row.price_per_share) },
    { header: 'Total', render: (row) => <span className="font-semibold text-success">{formatCurrency(row.total_amount)}</span> },
    { header: 'Date', render: (row) => formatDate(row.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Buy Transactions</h2>
        {data && (
          <p className="text-sm text-gray-500  mt-1">
            {data.totalBuyTransactions} transactions • Total: {formatCurrency(data.totalBuyAmount)}
          </p>
        )}
      </div>

      <Table
        columns={columns}
        data={data?.transactions}
        loading={loading}
        emptyTitle="No buy transactions"
        emptyDescription="You haven't made any purchases yet."
      />
    </div>
  );
}
