import { useState, useEffect, useMemo } from 'react';
import { Wallet, TrendingUp, TrendingDown, BarChart3, Database, LineChart } from 'lucide-react';
import { StatsCard } from '../../components/ui/Card';
import investorService from '../../services/investorService';
import { formatCurrency } from '../../utils/helpers';

export default function Portfolio() {
  const [stockHoldings, setStockHoldings] = useState(null);
  const [mfHoldings, setMFHoldings] = useState(null);
  const [transactions, setTransactions] = useState(null);
  const [activeStocks, setActiveStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('combined');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [hData, mfData, tData, sData] = await Promise.all([
          investorService.getHoldings().catch(() => null),
          investorService.getMFHoldings().catch(() => null),
          investorService.getTransactions().catch(() => null),
          investorService.getActiveStocks().catch(() => ({ stocks: [] })),
        ]);
        setStockHoldings(hData);
        setMFHoldings(mfData);
        setTransactions(tData);
        setActiveStocks(sData?.stocks || []);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const priceMap = useMemo(() => {
    const map = {};
    activeStocks.forEach((s) => { map[s.id] = Number(s.current_price); });
    return map;
  }, [activeStocks]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  // Stock calculations
  const stockInvested = stockHoldings ? Number(stockHoldings.totalInvested) : 0;
  let stockCurrentValue = 0;
  let stockUnrealizedPL = 0;
  if (stockHoldings?.holdings) {
    stockHoldings.holdings.forEach((h) => {
      const qty = Number(h.quantity);
      const invested = Number(h.invested_amount);
      const avgPrice = Number(h.average_buy_price);
      const livePrice = priceMap[h.stock_id];
      const effectivePrice = livePrice != null ? livePrice : avgPrice;
      if (effectivePrice > 0) {
        const cv = effectivePrice * qty;
        stockCurrentValue += cv;
        stockUnrealizedPL += cv - invested;
      } else { stockCurrentValue += invested; }
    });
  }

  // MF calculations
  const mfInvested = mfHoldings ? Number(mfHoldings.totalInvested || 0) : 0;
  const mfCurrentValue = mfHoldings ? Number(mfHoldings.totalCurrentValue || 0) : 0;
  const mfPL = mfHoldings ? Number(mfHoldings.totalProfitLoss || 0) : 0;
  const mfFundsList = mfHoldings?.mutualFunds || [];

  // Combined
  const totalInvested = stockInvested + mfInvested;
  const totalCurrentValue = stockCurrentValue + mfCurrentValue;
  const totalUnrealizedPL = stockUnrealizedPL + mfPL;

  const totalBuy = transactions ? Number(transactions.totalBuyAmount) : 0;
  const totalSell = transactions ? Number(transactions.totalSellAmount) : 0;
  const realizedPL = totalSell - totalBuy;

  const hasStockHoldings = stockHoldings?.holdings?.length > 0;
  const hasMFHoldings = mfFundsList.length > 0;

  const renderHoldings = () => {
    const items = [];

    if ((activeTab === 'stocks' || activeTab === 'combined') && hasStockHoldings) {
      stockHoldings.holdings.forEach((h) => {
        const invested = Number(h.invested_amount);
        const pct = totalInvested > 0 ? ((invested / totalInvested) * 100).toFixed(1) : 0;
        const qty = Number(h.quantity);
        const avgPrice = Number(h.average_buy_price);
        const livePrice = priceMap[h.stock_id];
        const effectivePrice = livePrice != null ? livePrice : avgPrice;
        let pl = null, plPercent = null;
        if (effectivePrice > 0) {
          const cv = effectivePrice * qty;
          pl = cv - invested;
          plPercent = ((effectivePrice - avgPrice) / avgPrice) * 100;
        }
        items.push({ id: h.id, type: 'Stock', symbol: h.stock_symbol, desc: `${h.quantity} shares @ ${formatCurrency(h.average_buy_price)}`, invested, pct, pl, plPercent, isLive: !!livePrice });
      });
    }

    if ((activeTab === 'mutualFunds' || activeTab === 'combined') && hasMFHoldings) {
      mfFundsList.forEach((mf) => {
        const invested = Number(mf.invested_amount);
        const pct = totalInvested > 0 ? ((invested / totalInvested) * 100).toFixed(1) : 0;
        const pl = mf.profit_loss;
        const plPercent = invested > 0 ? ((pl / invested) * 100) : 0;
        items.push({ id: `mf-${mf.mf_id}`, type: 'MF', symbol: mf.fund_name || mf.fundName, desc: `${Number(mf.total_units).toFixed(2)} units @ ${formatCurrency(mf.average_nav)}`, invested, pct, pl, plPercent, isLive: true });
      });
    }

    if (items.length === 0) {
      return <p className="text-sm text-gray-500  text-center py-8">No holdings in this category.</p>;
    }

    return (
      <div className="space-y-4 stagger-children">
        {items.map((item) => (
          <div key={item.id}>
            <div className="flex items-center justify-between mb-1">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${item.type === 'Stock' ? 'bg-primary/10 text-primary' : 'bg-purple-100 text-purple-700  '}`}>{item.type}</span>
                  <p className="text-sm font-medium text-[var(--text-primary)]">{item.symbol}</p>
                </div>
                <p className="text-xs text-gray-500  mt-0.5">{item.desc}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{formatCurrency(item.invested)}</p>
                <p className="text-xs text-gray-500 ">{item.pct}% of portfolio</p>
                {item.pl !== null && (
                  <p className={`text-xs font-medium ${item.pl >= 0 ? 'text-success' : 'text-danger'}`}>
                    {item.pl >= 0 ? '+' : ''}{formatCurrency(item.pl)}
                    {item.isLive && item.plPercent !== null ? ` (${item.plPercent >= 0 ? '+' : ''}${item.plPercent.toFixed(2)}%)` : ''}
                  </p>
                )}
              </div>
            </div>
            <div className="w-full bg-gray-200  rounded-full h-2">
              <div className="bg-primary rounded-full h-2 transition-all duration-500" style={{ width: `${Math.min(Number(item.pct), 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Portfolio</h2>
        <p className="text-sm text-gray-500  mt-1">Comprehensive view of your Stocks &amp; Mutual Fund investments</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 card-grid-stagger">
        <StatsCard icon={Wallet} label="Total Invested" value={formatCurrency(totalInvested)} color="primary" subtext={`Stocks: ${formatCurrency(stockInvested)} | MF: ${formatCurrency(mfInvested)}`} />
        <StatsCard icon={BarChart3} label="Current Value" value={formatCurrency(totalCurrentValue)} color="primary" subtext={totalInvested > 0 ? `${((totalCurrentValue / totalInvested - 1) * 100).toFixed(1)}% return` : ''} />
        <StatsCard icon={TrendingUp} label="Unrealized P&L" value={totalUnrealizedPL >= 0 ? `+${formatCurrency(totalUnrealizedPL)}` : formatCurrency(totalUnrealizedPL)} color={totalUnrealizedPL >= 0 ? 'success' : 'danger'} />
        <StatsCard icon={TrendingDown} label="Realized P&L" value={realizedPL >= 0 ? `+${formatCurrency(realizedPL)}` : formatCurrency(realizedPL)} color={realizedPL >= 0 ? 'success' : 'danger'} />
      </div>

      {/* Allocation bar */}
      {totalInvested > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in-up">
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
            <p className="text-xs font-medium text-gray-500  mb-2">Stock Allocation</p>
            <div className="w-full bg-gray-200  rounded-full h-2.5">
              <div className="h-full rounded-full bg-gradient-to-r from-primary to-indigo-400 transition-all duration-700" style={{ width: `${totalInvested > 0 ? (stockInvested / totalInvested) * 100 : 0}%` }} />
            </div>
            <p className="text-xs text-gray-400  mt-1">{formatCurrency(stockInvested)} ({totalInvested > 0 ? ((stockInvested / totalInvested) * 100).toFixed(1) : 0}%)</p>
          </div>
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
            <p className="text-xs font-medium text-gray-500  mb-2">MF Allocation</p>
            <div className="w-full bg-gray-200  rounded-full h-2.5">
              <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-400 transition-all duration-700" style={{ width: `${totalInvested > 0 ? (mfInvested / totalInvested) * 100 : 0}%` }} />
            </div>
            <p className="text-xs text-gray-400  mt-1">{formatCurrency(mfInvested)} ({totalInvested > 0 ? ((mfInvested / totalInvested) * 100).toFixed(1) : 0}%)</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      {(hasStockHoldings || hasMFHoldings) && (
        <>
          <div className="flex items-center gap-1 bg-gray-100  rounded-lg p-1 w-fit animate-fade-in-down">
            <button onClick={() => setActiveTab('combined')} className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'combined' ? 'bg-white  text-primary shadow-sm' : 'text-gray-500 '}`}>Combined ({(stockHoldings?.holdings?.length || 0) + mfFundsList.length})</button>
            <button onClick={() => setActiveTab('stocks')} className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'stocks' ? 'bg-white  text-primary shadow-sm' : 'text-gray-500 '}`}>Stocks ({stockHoldings?.holdings?.length || 0})</button>
            <button onClick={() => setActiveTab('mutualFunds')} className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'mutualFunds' ? 'bg-white  text-primary shadow-sm' : 'text-gray-500 '}`}>Mutual Funds ({mfFundsList.length})</button>
          </div>

          <div className="card animate-fade-in-up" key={activeTab}>
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
              {activeTab === 'stocks' ? 'Stock ' : activeTab === 'mutualFunds' ? 'MF ' : ''}Holdings Breakdown
            </h3>
            {renderHoldings()}
          </div>
        </>
      )}

      {!hasStockHoldings && !hasMFHoldings && (
        <div className="text-center py-16">
          <BarChart3 className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-[var(--text-primary)] mb-1">No portfolio data</h3>
          <p className="text-sm text-gray-500 ">Start investing in stocks or mutual funds to build your portfolio.</p>
        </div>
      )}
    </div>
  );
}
