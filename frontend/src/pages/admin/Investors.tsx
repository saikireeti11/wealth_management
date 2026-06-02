import { useState, useEffect, useCallback } from 'react';
import { Search, Power, PowerOff, Loader2, Eye, TrendingUp, Database, Wallet } from 'lucide-react';
import Table from '../../components/ui/Table';
import StatusBadge from '../../components/ui/StatusBadge';
import Modal from '../../components/ui/Modal';
import Toast from '../../components/ui/Toast';
import adminService from '../../services/adminService';
import { formatCurrency, formatDate } from '../../utils/helpers';

export default function Investors() {
  const [investors, setInvestors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [panSearch, setPanSearch] = useState('');
  const [panResult, setPanResult] = useState(null);
  const [searching, setSearching] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalAction, setModalAction] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // Portfolio view
  const [portfolioView, setPortfolioView] = useState(null);
  const [portfolioLoading, setPortfolioLoading] = useState(false);
  const [portfolioTab, setPortfolioTab] = useState('both');

  const fetchInvestors = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getAllInvestors();
      setInvestors(data.investors || []);
    } catch {
      setToast({ message: 'Failed to fetch investors', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInvestors();
  }, [fetchInvestors]);

  const handlePanSearch = async () => {
    if (!panSearch) return;
    setSearching(true);
    setPanResult(null);
    setPortfolioView(null);
    try {
      const data = await adminService.getInvestorByPan(panSearch.toUpperCase());
      setPanResult(data.investor);
    } catch (err) {
      setPanResult(null);
      setToast({ message: err.response?.data?.message || 'Investor not found', type: 'error' });
    } finally {
      setSearching(false);
    }
  };

  const loadPortfolio = async (pan) => {
    setPortfolioLoading(true);
    setPortfolioView(null);
    try {
      const data = await adminService.getInvestorBothHoldings(pan);
      setPortfolioView(data);
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed to load portfolio', type: 'error' });
    } finally {
      setPortfolioLoading(false);
    }
  };

  const handleToggleUser = (user, action) => {
    setSelectedUser(user);
    setModalAction(action);
    setModalOpen(true);
  };

  const confirmToggleUser = async () => {
    setModalLoading(true);
    try {
      if (modalAction === 'activate') {
        await adminService.activateUser(selectedUser.id);
        setToast({ message: `${selectedUser.first_name} activated`, type: 'success' });
      } else {
        await adminService.deactivateUser(selectedUser.id);
        setToast({ message: `${selectedUser.first_name} deactivated`, type: 'success' });
      }
      setModalOpen(false);
      fetchInvestors();
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed', type: 'error' });
    } finally {
      setModalLoading(false);
    }
  };

  const columns = [
    { header: 'Name', render: (row) => `${row.first_name} ${row.last_name}` },
    { header: 'Email', accessor: 'email' },
    { header: 'Mobile', accessor: 'mbl' },
    { header: 'PAN', accessor: 'pan' },
    { header: 'Status', render: (row) => <StatusBadge status={row.isActive} /> },
    { header: 'Joined', render: (row) => formatDate(row.createdAt) },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setPanSearch(row.pan); loadPortfolio(row.pan); }}
            className="p-1.5 rounded-lg text-gray-400 hover:text-primary hover:bg-primary/10 transition-colors"
            title="View Portfolio"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleToggleUser(row, row.isActive ? 'deactivate' : 'activate')}
            className={`p-1.5 rounded-lg transition-colors ${
              row.isActive
                ? 'text-gray-400  hover:text-danger hover:bg-red-50 '
                : 'text-gray-400  hover:text-success hover:bg-emerald-50 '
            }`}
            title={row.isActive ? 'Deactivate' : 'Activate'}
          >
            {row.isActive ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">Investors</h2>
          <p className="text-sm text-gray-500  mt-1">{investors.length} registered investors</p>
        </div>
      </div>

      {/* PAN Search */}
      <div className="card">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">Search by PAN</h3>
        <div className="flex gap-3">
          <input
            type="text"
            value={panSearch}
            onChange={(e) => setPanSearch(e.target.value.toUpperCase())}
            placeholder="Enter PAN (e.g., ABCDE1234F)"
            className="input-field max-w-xs"
          />
          <button onClick={handlePanSearch} className="btn-primary inline-flex items-center gap-2" disabled={searching}>
            {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Search
          </button>
        </div>
        {panResult && (
          <div className="mt-4 p-4 rounded-lg bg-gray-50  border border-[var(--border-color)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{panResult.first_name} {panResult.last_name}</p>
                <p className="text-xs text-gray-500  mt-1">Email: {panResult.email} | PAN: {panResult.pan}</p>
                <div className="mt-1"><StatusBadge status={panResult.isActive} /></div>
              </div>
              <button
                onClick={() => loadPortfolio(panResult.pan)}
                className="btn-primary inline-flex items-center gap-2 text-xs"
                disabled={portfolioLoading}
              >
                {portfolioLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Eye className="h-3 w-3" />}
                View Portfolio
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Portfolio View */}
      {portfolioView && (
        <div className="card animate-fade-in-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Portfolio: {portfolioView.investor?.name || panSearch}
            </h3>
            <button onClick={() => setPortfolioView(null)} className="text-xs text-gray-500 hover:text-gray-700 ">Close</button>
          </div>

          {/* Summary */}
          {portfolioView.portfolioSummary && (
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="p-3 rounded-lg bg-gray-50 ">
                <p className="text-xs text-gray-500 ">Total Invested</p>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{formatCurrency(portfolioView.portfolioSummary.totalInvestedAmount || 0)}</p>
              </div>
              <div className="p-3 rounded-lg bg-gray-50 ">
                <p className="text-xs text-gray-500 ">Current Value</p>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{formatCurrency(portfolioView.portfolioSummary.currentPortfolioValue || 0)}</p>
              </div>
              <div className="p-3 rounded-lg bg-gray-50 ">
                <p className="text-xs text-gray-500 ">P&L</p>
                <p className={`text-sm font-semibold ${(portfolioView.portfolioSummary.overallProfitLoss || 0) >= 0 ? 'text-success' : 'text-danger'}`}>
                  {(portfolioView.portfolioSummary.overallProfitLoss || 0) >= 0 ? '+' : ''}{formatCurrency(portfolioView.portfolioSummary.overallProfitLoss || 0)}
                </p>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex items-center gap-1 bg-gray-100  rounded-lg p-1 w-fit mb-4">
            <button onClick={() => setPortfolioTab('stocks')} className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${portfolioTab === 'stocks' ? 'bg-white  text-primary shadow-sm' : 'text-gray-500'}`}>
              Stocks ({(portfolioView.stocks || []).length})
            </button>
            <button onClick={() => setPortfolioTab('mf')} className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${portfolioTab === 'mf' ? 'bg-white  text-primary shadow-sm' : 'text-gray-500'}`}>
              MFs ({(portfolioView.mutualFunds || []).length})
            </button>
            <button onClick={() => setPortfolioTab('both')} className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${portfolioTab === 'both' ? 'bg-white  text-primary shadow-sm' : 'text-gray-500'}`}>
              Both
            </button>
          </div>

          {/* Stocks */}
          {(portfolioTab === 'stocks' || portfolioTab === 'both') && portfolioView.stocks?.length > 0 && (
            <div className="mb-4">
              <h4 className="text-xs font-semibold text-gray-500  mb-2 uppercase tracking-wider">Stock Holdings</h4>
              <div className="space-y-2">
                {portfolioView.stocks.map((s, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 ">
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">{s.stock_symbol}</p>
                      <p className="text-xs text-gray-500">{s.quantity} shares</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{formatCurrency(s.invested_amount)}</p>
                      <p className={`text-xs ${(s.profit_loss || 0) >= 0 ? 'text-success' : 'text-danger'}`}>
                        {s.profit_loss >= 0 ? '+' : ''}{formatCurrency(s.profit_loss)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mutual Funds */}
          {(portfolioTab === 'mf' || portfolioTab === 'both') && portfolioView.mutualFunds?.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-gray-500  mb-2 uppercase tracking-wider">MF Holdings</h4>
              <div className="space-y-2">
                {portfolioView.mutualFunds.map((mf, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 ">
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">{mf.fund_name}</p>
                      <p className="text-xs text-gray-500">{Number(mf.total_units).toFixed(2)} units</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{formatCurrency(mf.invested_amount)}</p>
                      <p className={`text-xs ${(mf.profit_loss || 0) >= 0 ? 'text-success' : 'text-danger'}`}>
                        {mf.profit_loss >= 0 ? '+' : ''}{formatCurrency(mf.profit_loss)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(!portfolioView.stocks?.length && !portfolioView.mutualFunds?.length) && (
            <p className="text-sm text-gray-500 text-center py-4">No holdings found for this investor.</p>
          )}
        </div>
      )}

      {/* Investors Table */}
      <Table columns={columns} data={investors} loading={loading} emptyTitle="No investors yet" emptyDescription="Investors will appear once they register." />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={confirmToggleUser}
        title={`${modalAction === 'activate' ? 'Activate' : 'Deactivate'} Investor`}
        message={`${modalAction === 'activate' ? 'Activate' : 'Deactivate'} ${selectedUser?.first_name} ${selectedUser?.last_name}?`}
        confirmText={modalAction === 'activate' ? 'Activate' : 'Deactivate'}
        confirmVariant={modalAction === 'activate' ? 'success' : 'danger'}
        loading={modalLoading}
      />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
