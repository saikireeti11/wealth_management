import { useState, useEffect, useMemo } from 'react';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';
import Table from '../../components/ui/Table';
import investorService from '../../services/investorService';
import { formatCurrency } from '../../utils/helpers';

const RISK_MAP = {
  Low: 'text-emerald-600',
  Moderate: 'text-yellow-600',
  High: 'text-red-600',
};

export default function MFHoldings() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await investorService.getMFHoldings();
        setData(result);
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const PLDisplay = ({ pl }) => {
    const isPositive = pl >= 0;
    return (
      <div className={`text-sm font-semibold ${isPositive ? 'text-success' : 'text-danger'}`}>
        <span className="flex items-center gap-1">
          {isPositive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
          {isPositive ? '+' : ''}{formatCurrency(pl)}
        </span>
      </div>
    );
  };

  const columns = [
    { header: 'Fund Name', render: (row) => (
      <div>
        <p className="font-semibold text-[var(--text-primary)]">{row.fund_name}</p>
        {row.category && <p className="text-xs text-gray-500 ">{row.category}</p>}
      </div>
    )},
    { header: 'Units', render: (row) => (
      <span className="font-medium">{row.total_units?.toFixed(4)}</span>
    )},
    { header: 'Avg. NAV', render: (row) => formatCurrency(row.average_nav) },
    { header: 'Current NAV', render: (row) => formatCurrency(row.current_nav) },
    { header: 'Invested', render: (row) => formatCurrency(row.invested_amount) },
    { header: 'Current Value', render: (row) => formatCurrency(row.current_value) },
    { header: 'P&L', render: (row) => <PLDisplay pl={row.profit_loss} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="animate-fade-in-up">
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Mutual Fund Holdings</h2>
        {data && (
          <p className="text-sm text-gray-500  mt-1">
            {data.totalHoldings} funds • Invested: {formatCurrency(data.totalInvested)} • Current: {formatCurrency(data.totalCurrentValue)} • 
            <span className={data.totalProfitLoss >= 0 ? 'text-success' : 'text-danger'}>
              {' '}{data.totalProfitLoss >= 0 ? '+' : ''}{formatCurrency(data.totalProfitLoss)}
            </span>
          </p>
        )}
      </div>

      <Table
        columns={columns}
        data={data?.mutualFunds}
        loading={loading}
        emptyTitle="No MF holdings yet"
        emptyDescription="Start by investing in mutual funds."
      />
    </div>
  );
}
