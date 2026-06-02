import { useState, useEffect, useMemo } from 'react';
import Table from '../../components/ui/Table';
import investorService from '../../services/investorService';
import { formatCurrency, formatDate } from '../../utils/helpers';


export default function Holdings() {
  const [data, setData] = useState(null);
  const [activeStocks, setActiveStocks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [hResult, sResult] = await Promise.all([
          investorService.getHoldings().catch(() => null),
          investorService.getActiveStocks().catch(() => ({ stocks: [] })),
        ]);
        setData(hResult);
        setActiveStocks(sResult?.stocks || []);
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Build stock_id -> current_price map
  const priceMap = useMemo(() => {
    const map = {};
    activeStocks.forEach((s) => {
      map[s.id] = Number(s.current_price);
    });
    return map;
  }, [activeStocks]);

  const PLDisplay = ({ holding }) => {
    const qty = Number(holding.quantity);
    const invested = Number(holding.invested_amount);
    const avgPrice = Number(holding.average_buy_price);
    const currPrice = priceMap[holding.stock_id];
    // Use live price if available, otherwise fall back to average buy price
    const effectivePrice = currPrice != null ? currPrice : avgPrice;
    if (effectivePrice > 0) {
      const currentValue = effectivePrice * qty;
      const pl = currentValue - invested;
      const plPercent = ((effectivePrice - avgPrice) / avgPrice) * 100;
      return (
        <div className="text-right">
          <p className={`text-sm font-semibold ${pl >= 0 ? 'text-success' : 'text-danger'}`}>
            {pl >= 0 ? '+' : ''}{formatCurrency(pl)}
          </p>
          <p className={`text-xs ${plPercent >= 0 ? 'text-success' : 'text-danger'}`}>
            {currPrice ? (plPercent >= 0 ? '+' : '') + plPercent.toFixed(2) + '%' : 'No live data'}
          </p>
        </div>
      );
    }
    return (
      <div className="text-right">
        <p className="text-sm font-medium">{formatCurrency(invested)}</p>
        <p className="text-xs text-gray-500 ">—</p>
      </div>
    );
  };

  const columns = [
    { header: 'Symbol', render: (row) => <span className="font-semibold">{row.stock_symbol}</span> },
    { header: 'Name', accessor: 'stock_name' },
    { header: 'Quantity', render: (row) => <span className="font-medium">{row.quantity}</span> },
    { header: 'Avg. Buy Price', render: (row) => formatCurrency(row.average_buy_price) },
    { header: 'Current Price', render: (row) => {
      const cp = priceMap[row.stock_id];
      return cp != null ? formatCurrency(cp) : <span className="text-gray-400  italic text-xs">N/A</span>;
    } },
    { header: 'Invested', render: (row) => formatCurrency(row.invested_amount) },
    { header: 'P&L', render: (row) => <PLDisplay holding={row} /> },
    { header: 'Holding Since', render: (row) => formatDate(row.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div className="animate-fade-in-up">
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Your Holdings</h2>
        {data && (
          <p className="text-sm text-gray-500  mt-1">
            {data.totalHoldings} holdings • Total invested: {formatCurrency(data.totalInvested)}
          </p>
        )}
      </div>

      <Table
        columns={columns}
        data={data?.holdings}
        loading={loading}
        emptyTitle="No holdings yet"
        emptyDescription="Start by buying stocks in the market."
      />
    </div>
  );
}
