import { useState, useEffect, useCallback } from 'react';
import Table from '../../components/ui/Table';
import StatusBadge from '../../components/ui/StatusBadge';
import Toast from '../../components/ui/Toast';
import { formatCurrency, formatDate } from '../../utils/helpers';

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      // Note: Backend doesn't expose a global transactions endpoint for admin
      // This page is prepared for when it does
      setTransactions([]);
    } catch {
      setToast({ message: 'Failed to fetch transactions', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const columns = [
    { header: 'Investor', render: (row) => `${row.investor_first_name} ${row.investor_last_name}` },
    { header: 'Stock', render: (row) => `${row.stock_name} (${row.stock_symbol})` },
    { header: 'Type', render: (row) => <StatusBadge status={row.transaction_type} type="transaction" /> },
    { header: 'Qty', render: (row) => row.quantity },
    { header: 'Price/Share', render: (row) => formatCurrency(row.price_per_share) },
    { header: 'Total', render: (row) => formatCurrency(row.total_amount) },
    { header: 'Date', render: (row) => formatDate(row.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">All Transactions</h2>
        <p className="text-sm text-gray-500  mt-1">Platform-wide transaction history</p>
      </div>

      <Table
        columns={columns}
        data={transactions}
        loading={loading}
        emptyTitle="No transactions available"
        emptyDescription="Global transactions API endpoint coming soon."
      />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
