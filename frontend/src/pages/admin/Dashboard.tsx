import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Briefcase,
  CheckCircle,
  ArrowLeftRight,
  Loader2,
  PlusCircle,
  Search,
  ClipboardList,
  TrendingUp,
  AlertCircle,
  Activity,
  BarChart3,
  ShieldCheck,
  UserPlus,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { StatsCard } from '../../components/ui/Card';
import adminService from '../../services/adminService';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [mfCount, setMfCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [data, mfData] = await Promise.all([
          adminService.getDashboardStats(),
          adminService.getAllMutualFunds().catch(() => ({ mutualFunds: [] })),
        ]);
        const activeCount = data.stocks?.filter((s) => s.isActive).length || 0;
        setStats({ ...data, activeStocks: activeCount });
        setMfCount(mfData.mutualFunds?.length || 0);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center animate-fade-in-up">
          <div className="relative mx-auto mb-6 w-16 h-16">
            <Loader2 className="h-16 w-16 animate-spin text-primary" />
            <div className="absolute inset-0 rounded-full bg-primary/5 animate-ping" style={{ animationDuration: '3s' }} />
          </div>
          <p className="text-sm text-gray-500 ">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center animate-fade-in-up">
          <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-red-100  flex items-center justify-center">
            <AlertCircle className="h-8 w-8 text-danger" />
          </div>
          <p className="text-danger text-sm font-medium">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 btn-primary text-xs"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const totalInvestors = stats?.totalInvestors || 0;
  const totalStocks = stats?.totalStocks || 0;
  const activeStocks = stats?.activeStocks || 0;
  const inactiveStocks = totalStocks - activeStocks;
  const recentInvestors = stats?.investors?.slice(0, 4) || [];
  const recentStocks = stats?.stocks?.slice(0, 5) || [];

  const quickActions = [
    { label: 'Add Stock', icon: PlusCircle, path: '/admin/stocks/add', color: 'primary' },
    { label: 'All Stocks', icon: Briefcase, path: '/admin/stocks', color: 'info' },
    { label: 'Add MF', icon: Plus, path: '/admin/mutual-funds/add', color: 'primary' },
    { label: 'All MFs', icon: TrendingUp, path: '/admin/mutual-funds', color: 'info' },
    { label: 'Investors', icon: Users, path: '/admin/investors', color: 'success' },
    { label: 'Audit Logs', icon: ClipboardList, path: '/admin/audit-logs', color: 'warning' },
  ];

  return (
    <div className="space-y-6">
      {/* ===== HEADER SECTION ===== */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/10 p-6 lg:p-7">
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-primary/5 rounded-full -translate-y-1/3 translate-x-1/4 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-56 h-56 bg-primary/5 rounded-full translate-y-1/3 -translate-x-1/4 blur-3xl" />
        <div className="relative">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl lg:text-2xl font-bold text-[var(--text-primary)]">
                  Welcome Back
                </h1>
                <p className="text-sm text-gray-400 mt-0.5">
                  Here's what's happening with your platform today
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm">
                <ShieldCheck className="h-3.5 w-3.5 text-success" />
                <span className="text-[var(--text-primary)] font-medium text-xs">System Online</span>
              </div>
              <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] shadow-sm">
                <UserPlus className="h-3.5 w-3.5 text-primary" />
                <span className="text-[var(--text-primary)] font-medium text-xs">{totalInvestors} Users</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== STATS CARDS ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 card-grid-stagger">
        <StatsCard
          icon={Users}
          label="Total Investors"
          value={totalInvestors}
          color="primary"
          subtext="Registered users"
          onClick={() => navigate('/admin/investors')}
        />
        <StatsCard
          icon={Briefcase}
          label="Total Stocks"
          value={totalStocks}
          color="info"
          subtext="All listed stocks"
          onClick={() => navigate('/admin/stocks')}
        />
        <StatsCard
          icon={CheckCircle}
          label="Active Stocks"
          value={activeStocks}
          color="success"
          subtext={inactiveStocks > 0 ? `${inactiveStocks} inactive` : 'All active'}
          onClick={() => navigate('/admin/stocks')}
        />
        <StatsCard
          icon={TrendingUp}
          label="Mutual Funds"
          value={mfCount}
          color="purple"
          subtext="Total MFs"
          onClick={() => navigate('/admin/mutual-funds')}
        />
      </div>

      {/* ===== QUICK ACTIONS ===== */}
      <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="h-3.5 w-3.5 text-primary" />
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

      {/* ===== MAIN CONTENT GRID ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ===== RECENT STOCKS ===== */}
        <div className="lg:col-span-2 animate-fade-in-up" style={{ animationDelay: '0.35s' }}>
          <div className="relative overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)]">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Recent Stocks</h3>
              </div>
              {recentStocks.length > 0 && (
                <button
                  onClick={() => navigate('/admin/stocks')}
                  className="text-xs text-primary hover:text-primary-dark inline-flex items-center gap-1 transition-colors"
                >
                  View All <ChevronRight className="h-3 w-3" />
                </button>
              )}
            </div>

            {recentStocks.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full stagger-rows">
                  <thead>
                    <tr className="bg-gray-50 ">
                      <th className="table-header">Symbol</th>
                      <th className="table-header">Name</th>
                      <th className="table-header">Price</th>
                      <th className="table-header">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-color)]">
                    {recentStocks.map((stock) => (
                      <tr
                        key={stock.id}
                        onClick={() => navigate(`/admin/stocks/details/${stock.id}`)}
                        className="bg-[var(--bg-card)] hover:bg-gray-50  transition-colors duration-150 cursor-pointer"
                      >
                        <td className="table-cell">
                          <span className="font-mono font-semibold text-primary text-xs bg-primary/5  px-2 py-1 rounded-md">
                            {stock.stock_symbol}
                          </span>
                        </td>
                        <td className="table-cell font-medium text-sm">{stock.stock_name}</td>
                        <td className="table-cell">
                          <span className="font-semibold text-sm">₹{Number(stock.current_price).toFixed(2)}</span>
                        </td>
                        <td className="table-cell">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                            stock.isActive
                              ? 'bg-emerald-100 text-emerald-700  '
                              : 'bg-red-100 text-red-700  '
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              stock.isActive ? 'bg-emerald-500' : 'bg-red-500'
                            }`} />
                            {stock.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="rounded-full bg-gray-100  p-3 mb-3">
                  <Briefcase className="h-6 w-6 text-gray-400 " />
                </div>
                <p className="text-sm text-gray-500 ">No stocks added yet</p>
                <button
                  onClick={() => navigate('/admin/stocks/add')}
                  className="mt-3 btn-primary text-xs"
                >
                  Add First Stock
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ===== RECENT INVESTORS ===== */}
        <div className="animate-fade-in-up" style={{ animationDelay: '0.45s' }}>
          <div className="relative overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] h-full">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)]">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">Recent Investors</h3>
              </div>
              {recentInvestors.length > 0 && (
                <button
                  onClick={() => navigate('/admin/investors')}
                  className="text-xs text-primary hover:text-primary-dark inline-flex items-center gap-1 transition-colors"
                >
                  View All <ChevronRight className="h-3 w-3" />
                </button>
              )}
            </div>

            {recentInvestors.length > 0 ? (
              <div className="divide-y divide-[var(--border-color)]">
                {recentInvestors.map((investor, index) => (
                  <div
                    key={investor.id || index}
                    className="flex items-center gap-3 px-6 py-3.5 hover:bg-gray-50  transition-colors duration-150 cursor-pointer"
                    onClick={() => navigate('/admin/investors')}
                  >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-primary-light flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm">
                      {investor.username ? investor.username.charAt(0).toUpperCase() : '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {investor.username || 'Unknown User'}
                      </p>
                      <p className="text-xs text-gray-500  truncate">
                        {investor.email || 'No email'}
                      </p>
                    </div>
                    <div className="text-xs text-gray-400  shrink-0">
                      {investor.isActive ? (
                        <span className="flex items-center gap-1 text-success">
                          <span className="w-1.5 h-1.5 rounded-full bg-success" />
                          Active
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-gray-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                          Inactive
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="rounded-full bg-gray-100  p-3 mb-3">
                  <UserPlus className="h-6 w-6 text-gray-400 " />
                </div>
                <p className="text-sm text-gray-500 ">No investors yet</p>
              </div>
            )}

            {/* Mini summary footer */}
            <div className="px-6 py-3 border-t border-[var(--border-color)] bg-gray-50/50 ">
              <div className="flex items-center justify-between text-xs text-gray-500 ">
                <span>Total Investors</span>
                <span className="font-semibold text-[var(--text-primary)]">{totalInvestors}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== STOCK STATUS OVERVIEW BAR ===== */}
      {totalStocks > 0 && (
        <div className="animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Stock Status Overview</h3>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-500 ">Active Stocks</span>
                  <span className="font-semibold text-[var(--text-primary)]">{activeStocks} / {totalStocks}</span>
                </div>
                <div className="w-full bg-gray-200  rounded-full h-2.5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-success to-emerald-400 transition-all duration-1000 ease-out"
                    style={{ width: `${(activeStocks / totalStocks) * 100}%` }}
                  />
                </div>
              </div>
              <div className="flex gap-4 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-success" />
                  <span className="text-gray-500 ">{activeStocks} Active</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-danger" />
                  <span className="text-gray-500 ">{inactiveStocks} Inactive</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
