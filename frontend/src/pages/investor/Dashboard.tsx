import { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wallet, TrendingUp, TrendingDown, BarChart3, Loader2,
  PieChart, Database, ShoppingCart, DollarSign, Activity, Sparkles,
  Target, ChevronRight, User, ArrowLeftRight, LineChart,
} from 'lucide-react';
import { PieChart as RechartPie, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { StatsCard } from '../../components/ui/Card';
import investorService from '../../services/investorService';
import { formatCurrency } from '../../utils/helpers';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899'];

export default function InvestorDashboard() {
  const [stockHoldings, setStockHoldings] = useState(null);
  const [mfHoldings, setMFHoldings] = useState(null);
  const [transactions, setTransactions] = useState(null);
  const [activeStocks, setActiveStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('combined');
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Build price map for stocks
  const priceMap = useMemo(() => {
    const map = {};
    activeStocks.forEach((s) => {
      map[s.id] = Number(s.current_price);
    });
    return map;
  }, [activeStocks]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center animate-fade-in-up">
          <div className="relative mx-auto mb-6 w-16 h-16">
            <Loader2 className="h-16 w-16 animate-spin text-primary" />
            <div className="absolute inset-0 rounded-full bg-primary/5 animate-ping" style={{ animationDuration: '3s' }} />
          </div>
          <p className="text-sm text-gray-500 ">Loading your portfolio...</p>
        </div>
      </div>
    );
  }

  // === Stock Portfolio ===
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
      } else {
        stockCurrentValue += invested;
      }
    });
  }

  // === MF Portfolio ===
  const mfInvested = mfHoldings ? Number(mfHoldings.totalInvested || 0) : 0;
  const mfCurrentValue = mfHoldings ? Number(mfHoldings.totalCurrentValue || 0) : 0;
  const mfPL = mfHoldings ? Number(mfHoldings.totalProfitLoss || 0) : 0;
  const mfFundsList = mfHoldings?.mutualFunds || [];

  // === Combined ===
  const totalInvested = stockInvested + mfInvested;
  const totalCurrentValue = stockCurrentValue + mfCurrentValue;
  const totalUnrealizedPL = stockUnrealizedPL + mfPL;
  const hasStockHoldings = stockHoldings?.holdings?.length > 0;
  const hasMFHoldings = mfFundsList.length > 0;

  const totalBuy = transactions ? Number(transactions.totalBuyAmount) : 0;
  const totalSell = transactions ? Number(transactions.totalSellAmount) : 0;
  const hasTransactions = transactions?.transactions?.length > 0;
  const realizedPL = totalSell - totalBuy;

  // Pie data for combined portfolio (stocks + MFs)
  const pieData = [];
  if (stockHoldings?.holdings) {
    stockHoldings.holdings.forEach((h) => {
      pieData.push({ name: h.stock_symbol, value: Number(h.invested_amount), type: 'Stock' });
    });
  }
  mfFundsList.forEach((mf) => {
    pieData.push({ name: mf.fund_name || mf.fundName, value: Number(mf.invested_amount), type: 'MF' });
  });

  const txnChartData = [
    { name: 'Buy', amount: totalBuy },
    { name: 'Sell', amount: totalSell },
  ];

  // Quick action links (include MF)
  const quickActions = [
    { label: 'Buy Stocks', icon: ShoppingCart, path: '/investor/buy', color: 'primary' },
    { label: 'Buy MF', icon: Wallet, path: '/investor/buy-mf', color: 'info' },
    { label: 'Holdings', icon: Database, path: '/investor/holdings', color: 'info' },
    { label: 'Market MFs', icon: LineChart, path: '/investor/market-mf', color: 'warning' },
    { label: 'Portfolio', icon: PieChart, path: '/investor/portfolio', color: 'success' },
    { label: 'Profile', icon: User, path: '/investor/profile', color: 'primary' },
  ];

  // Render the current portfolio breakdown
  const renderPortfolioBreakdown = () => {
    const items = [];

    if (activeTab === 'stocks' || activeTab === 'combined') {
      if (hasStockHoldings) {
        stockHoldings.holdings.slice(0, 5).forEach((h) => {
          const pct = totalInvested > 0 ? ((Number(h.invested_amount) / totalInvested) * 100).toFixed(1) : 0;
          const livePrice = priceMap[h.stock_id];
          const pl = livePrice != null
            ? ((Number(livePrice) - Number(h.average_buy_price)) / Number(h.average_buy_price)) * 100
            : null;
          items.push({ id: h.stock_id, symbol: h.stock_symbol, name: h.stock_name, type: 'Stock', units: `${h.quantity} shares`, invested: Number(h.invested_amount), pct, pl });
        });
      }
    }

    if (activeTab === 'mutualFunds' || activeTab === 'combined') {
      mfFundsList.slice(0, 5).forEach((mf) => {
        const pct = totalInvested > 0 ? ((Number(mf.invested_amount) / totalInvested) * 100).toFixed(1) : 0;
        const pl = mf.profit_loss != null
          ? ((Number(mf.profit_loss) / Number(mf.invested_amount)) * 100)
          : null;
        items.push({ id: `mf-${mf.mf_id}`, symbol: mf.fund_name || mf.fundName, name: mf.category || '', type: 'MF', units: `${Number(mf.total_units).toFixed(2)} units`, invested: Number(mf.invested_amount), pct, pl });
      });
    }

    if (items.length === 0) return null;

    return (
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="group">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                  item.type === 'Stock' ? 'bg-primary/10 text-primary' : 'bg-purple-100 text-purple-700  '
                }`}>{item.type}</span>
                <span className="font-mono font-semibold text-xs text-[var(--text-primary)]">
                  {item.symbol}
                </span>
                <span className="text-xs text-gray-500 ">{item.units}</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{formatCurrency(item.invested)}</p>
                {item.pl !== null && (
                  <p className={`text-xs ${item.pl >= 0 ? 'text-success' : 'text-danger'}`}>
                    {item.pl >= 0 ? '+' : ''}{item.pl.toFixed(1)}%
                  </p>
                )}
              </div>
            </div>
            <div className="w-full bg-gray-200  rounded-full h-1.5 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-primary-light transition-all duration-1000 ease-out"
                style={{ width: `${Math.min(Number(item.pct), 100)}%` }}
              />
            </div>
            <p className="text-xs text-gray-400  mt-1">{item.pct}% of portfolio</p>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* ===== HEADER SECTION ===== */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/10 p-6 lg:p-7">
        <div className="absolute top-0 right-0 w-72 h-72 bg-primary/5 rounded-full -translate-y-1/3 translate-x-1/4 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-56 h-56 bg-primary/5 rounded-full translate-y-1/3 -translate-x-1/4 blur-3xl" />
        <div className="relative">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl lg:text-2xl font-bold text-[var(--text-primary)]">
                  Your Dashboard
                </h1>
                <p className="text-sm text-gray-400 mt-0.5">
                  Track your Stocks &amp; Mutual Fund portfolio
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm">
                <Wallet className="h-3.5 w-3.5 text-primary" />
                <span className="text-[var(--text-primary)] font-semibold text-xs">{formatCurrency(totalInvested)}</span>
              </div>
              <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm">
                <Target className="h-3.5 w-3.5 text-primary" />
                <span className="text-[var(--text-primary)] font-semibold text-xs">{(stockHoldings?.holdings?.length || 0) + mfFundsList.length} Holdings</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== STATS CARDS ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 card-grid-stagger">
        <StatsCard
          icon={Wallet}
          label="Total Invested"
          value={formatCurrency(totalInvested)}
          color="primary"
          subtext={`Stocks: ${formatCurrency(stockInvested)} | MF: ${formatCurrency(mfInvested)}`}
          onClick={() => navigate('/investor/portfolio')}
        />
        <StatsCard
          icon={BarChart3}
          label="Current Value"
          value={formatCurrency(totalCurrentValue)}
          color="info"
          subtext={totalInvested > 0 ? `${((totalCurrentValue / totalInvested - 1) * 100).toFixed(1)}% return` : 'No data'}
          onClick={() => navigate('/investor/portfolio')}
        />
        <StatsCard
          icon={TrendingUp}
          label="Unrealized P&L"
          value={totalUnrealizedPL >= 0 ? `+${formatCurrency(totalUnrealizedPL)}` : formatCurrency(totalUnrealizedPL)}
          color={totalUnrealizedPL >= 0 ? 'success' : 'danger'}
          subtext={totalUnrealizedPL >= 0 ? 'Paper profit' : 'Paper loss'}
          onClick={() => navigate('/investor/portfolio')}
        />
        <StatsCard
          icon={TrendingDown}
          label="Realized P&L"
          value={realizedPL >= 0 ? `+${formatCurrency(realizedPL)}` : formatCurrency(realizedPL)}
          color={realizedPL >= 0 ? 'success' : 'danger'}
          subtext={realizedPL >= 0 ? 'Closed profit' : 'Closed loss'}
          onClick={() => navigate('/investor/transactions')}
        />
      </div>

      {/* ===== ALLOCATION OVERVIEW ===== */}
      {totalInvested > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-500 ">Stock Allocation</p>
              <p className="text-sm font-semibold text-[var(--text-primary)]">{totalInvested > 0 ? ((stockInvested / totalInvested) * 100).toFixed(1) : 0}%</p>
            </div>
            <div className="w-full bg-gray-200  rounded-full h-2.5">
              <div className="h-full rounded-full bg-gradient-to-r from-primary to-indigo-400 transition-all duration-700" style={{ width: `${totalInvested > 0 ? (stockInvested / totalInvested) * 100 : 0}%` }} />
            </div>
            <p className="text-xs text-gray-400  mt-1">{formatCurrency(stockInvested)} invested</p>
          </div>
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-500 ">MF Allocation</p>
              <p className="text-sm font-semibold text-[var(--text-primary)]">{totalInvested > 0 ? ((mfInvested / totalInvested) * 100).toFixed(1) : 0}%</p>
            </div>
            <div className="w-full bg-gray-200  rounded-full h-2.5">
              <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-400 transition-all duration-700" style={{ width: `${totalInvested > 0 ? (mfInvested / totalInvested) * 100 : 0}%` }} />
            </div>
            <p className="text-xs text-gray-400  mt-1">{formatCurrency(mfInvested)} invested</p>
          </div>
        </div>
      )}

      {/* ===== QUICK ACTIONS ===== */}
      <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-center gap-2 mb-3">
          <Activity className="h-3.5 w-3.5 text-primary" />
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Quick Actions</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {quickActions.map((action, index) => (
            <button
              key={action.path}
              onClick={() => navigate(action.path)}
              className="group relative overflow-hidden rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5 active:scale-[0.98]"
              style={{ animationDelay: `${0.25 + index * 0.04}s` }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              <div className="relative">
                <div className={`p-1.5 rounded-lg w-fit mb-1.5 transition-transform duration-200 group-hover:scale-110 ${
                  action.color === 'primary' ? 'bg-primary/10 text-primary' :
                  action.color === 'info' ? 'bg-blue-100 text-blue-600' :
                  action.color === 'warning' ? 'bg-yellow-100 text-yellow-600' :
                  action.color === 'success' ? 'bg-emerald-100 text-emerald-600' :
                  'bg-red-100 text-red-600'
                }`}>
                  <action.icon className="h-4 w-4" />
                </div>
                <p className="text-xs font-medium text-[var(--text-primary)]">{action.label}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ===== CHARTS SECTION ===== */}
      {pieData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Combined Portfolio Distribution */}
          <div className="relative overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center gap-2 mb-4">
              <PieChart className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Combined Portfolio</h3>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <RechartPie>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={105}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend
                  formatter={(value) => (
                    <span style={{ color: 'var(--text-primary)', fontSize: '12px' }}>{value}</span>
                  )}
                />
              </RechartPie>
            </ResponsiveContainer>
          </div>

          {/* Buy vs Sell Volume */}
          {(totalBuy > 0 || totalSell > 0) && (
            <div className="relative overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Buy vs Sell Volume</h3>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={txnChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--text-secondary)" fontSize={12} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} tickLine={false} axisLine={false} />
                  <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="amount" radius={[6, 6, 0, 0]} barSize={60}>
                    {txnChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.name === 'Buy' ? '#10b981' : '#ef4444'} className="transition-all duration-300 hover:opacity-80" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* ===== EMPTY STATE ===== */}
      {!hasStockHoldings && !hasMFHoldings && !hasTransactions && (
        <div className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <div className="relative overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center mb-4">
              <PieChart className="h-8 w-8 text-primary/60" />
            </div>
            <h3 className="text-base font-semibold text-[var(--text-primary)] mb-2">No Portfolio Data Yet</h3>
            <p className="text-sm text-gray-500  max-w-sm mx-auto mb-6">
              Start investing in stocks or mutual funds to see your portfolio here.
            </p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => navigate('/investor/buy')} className="btn-primary inline-flex items-center gap-2 text-sm">
                <ShoppingCart className="h-4 w-4" /> Buy Stocks
              </button>
              <button onClick={() => navigate('/investor/buy-mf')} className="btn-primary inline-flex items-center gap-2 text-sm bg-purple-600 hover:bg-purple-700">
                <Wallet className="h-4 w-4" /> Buy MF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== HOLDINGS TABS ===== */}
      {(hasStockHoldings || hasMFHoldings) && (
        <div className="animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
          <div className="flex items-center gap-1 bg-gray-100  rounded-lg p-1 w-fit mb-4">
            <button onClick={() => setActiveTab('combined')} className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'combined' ? 'bg-white  text-primary shadow-sm' : 'text-gray-500 '}`}>
              Combined ({mfFundsList.length + (stockHoldings?.holdings?.length || 0)})
            </button>
            <button onClick={() => setActiveTab('stocks')} className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'stocks' ? 'bg-white  text-primary shadow-sm' : 'text-gray-500 '}`}>
              Stocks ({stockHoldings?.holdings?.length || 0})
            </button>
            <button onClick={() => setActiveTab('mutualFunds')} className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${activeTab === 'mutualFunds' ? 'bg-white  text-primary shadow-sm' : 'text-gray-500 '}`}>
              Mutual Funds ({mfFundsList.length})
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Portfolio Breakdown */}
            <div className="relative overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {activeTab === 'stocks' ? 'Stock Holdings' : activeTab === 'mutualFunds' ? 'MF Holdings' : 'Combined Holdings'}
                  </h3>
                </div>
                <button onClick={() => navigate(activeTab === 'mutualFunds' ? '/investor/mf-holdings' : '/investor/holdings')} className="text-xs text-primary hover:text-primary-dark inline-flex items-center gap-1 transition-colors">
                  View All <ChevronRight className="h-3 w-3" />
                </button>
              </div>
              {renderPortfolioBreakdown() || (
                <p className="text-sm text-gray-500  text-center py-6">
                  No {activeTab === 'stocks' ? 'stock' : 'MF'} holdings yet.
                </p>
              )}
            </div>

            {/* Recent Transactions */}
            {(hasTransactions && (activeTab !== 'mutualFunds' || true)) && (
              <div className="relative overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <ArrowLeftRight className="h-4 w-4 text-primary" />
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">Recent Stock Transactions</h3>
                  </div>
                  <button onClick={() => navigate('/investor/transactions')} className="text-xs text-primary hover:text-primary-dark inline-flex items-center gap-1 transition-colors">
                    View All <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {transactions.transactions.slice(0, 5).map((t) => (
                    <div key={t.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50  transition-colors duration-150">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${t.transaction_type === 'BUY' ? 'bg-emerald-100 text-emerald-600  ' : 'bg-red-100 text-red-600  '}`}>
                          {t.transaction_type === 'BUY' ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[var(--text-primary)]">{t.stock_symbol}</p>
                          <p className="text-xs text-gray-500 ">{t.quantity} shares</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${t.transaction_type === 'BUY' ? 'bg-emerald-100 text-emerald-700  ' : 'bg-red-100 text-red-700  '}`}>{t.transaction_type}</span>
                        <p className={`text-sm font-semibold mt-0.5 ${t.transaction_type === 'BUY' ? 'text-danger' : 'text-success'}`}>{t.transaction_type === 'BUY' ? '-' : '+'}{formatCurrency(t.total_amount)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== MARKET WATCH ===== */}
      {activeStocks.length > 0 && !hasStockHoldings && !hasMFHoldings && !hasTransactions && (
        <div className="animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
          <div className="relative overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Available Stocks</h3>
              </div>
              <button onClick={() => navigate('/investor/market')} className="text-xs text-primary hover:text-primary-dark inline-flex items-center gap-1 transition-colors">View All <ChevronRight className="h-3 w-3" /></button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {activeStocks.slice(0, 8).map((stock) => (
                <div key={stock.id} onClick={() => navigate('/investor/buy')} className="p-3 rounded-lg bg-gray-50  border border-[var(--border-color)] hover:border-primary/30 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
                  <p className="font-mono font-semibold text-xs text-primary">{stock.stock_symbol}</p>
                  <p className="text-xs text-gray-500  mt-0.5 truncate">{stock.stock_name}</p>
                  <p className="text-sm font-semibold text-[var(--text-primary)] mt-1">₹{Number(stock.current_price).toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
