import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Power, PowerOff, Activity, CheckCircle, XCircle } from 'lucide-react';
import Table from '../../components/ui/Table';
import StatusBadge from '../../components/ui/StatusBadge';
import Modal from '../../components/ui/Modal';
import Toast from '../../components/ui/Toast';
import adminService from '../../services/adminService';
import { formatCurrency, formatDate } from '../../utils/helpers';

const FILTERS = [
  { key: 'ALL', label: 'All', icon: null },
  { key: 'ACTIVE', label: 'Active', icon: CheckCircle },
  { key: 'INACTIVE', label: 'Inactive', icon: XCircle },
];

const RISK_COLORS = {
  Low: 'text-emerald-600 bg-emerald-50 ',
  Moderate: 'text-yellow-600 bg-yellow-50 ',
  High: 'text-red-600 bg-red-50 ',
};

export default function AllMFs() {
  const [mutualFunds, setMutualFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMF, setSelectedMF] = useState(null);
  const [modalAction, setModalAction] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const fetchMFs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getAllMutualFunds();
      setMutualFunds(data.mutualFunds || []);
    } catch (err) {
      setToast({ message: 'Failed to fetch mutual funds', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMFs();
  }, [fetchMFs]);

  const activeCount = useMemo(() => mutualFunds.filter((mf) => mf.isActive).length, [mutualFunds]);
  const inactiveCount = useMemo(() => mutualFunds.filter((mf) => !mf.isActive).length, [mutualFunds]);

  const filteredMFs = useMemo(() => {
    if (activeFilter === 'ACTIVE') return mutualFunds.filter((mf) => mf.isActive);
    if (activeFilter === 'INACTIVE') return mutualFunds.filter((mf) => !mf.isActive);
    return mutualFunds;
  }, [mutualFunds, activeFilter]);

  const getCount = (key) => {
    if (key === 'ALL') return mutualFunds.length;
    if (key === 'ACTIVE') return activeCount;
    return inactiveCount;
  };

  const handleToggleStatus = (mf, action) => {
    setSelectedMF(mf);
    setModalAction(action);
    setModalOpen(true);
  };

  const confirmToggleStatus = async () => {
    setModalLoading(true);
    try {
      await adminService.toggleMutualFundStatus(selectedMF.id);
      setToast({
        message: `Mutual Fund "${selectedMF.fundName}" ${modalAction === 'activate' ? 'activated' : 'deactivated'}`,
        type: 'success',
      });
      setModalOpen(false);
      fetchMFs();
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Operation failed', type: 'error' });
    } finally {
      setModalLoading(false);
    }
  };

  const columns = [
    {
      header: 'Fund Name',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--text-primary)]">{row.fundName}</p>
          <p className="text-xs text-gray-500 ">{row.fundManager || '—'}</p>
        </div>
      ),
    },
    {
      header: 'Category',
      render: (row) => <span className="text-xs font-medium text-gray-600 ">{row.category}</span>,
    },
    {
      header: 'NAV',
      render: (row) => <span className="font-semibold">{formatCurrency(row.nav)}</span>,
    },
    {
      header: 'Risk',
      render: (row) => (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${RISK_COLORS[row.riskLevel] || 'text-gray-600 bg-gray-100'}`}>
          <Activity className="h-3 w-3" />
          {row.riskLevel}
        </span>
      ),
    },
    {
      header: 'Returns (1Y)',
      render: (row) => (
        <span className={`font-medium text-sm ${Number(row.returns1Y) >= 0 ? 'text-success' : 'text-danger'}`}>
          {Number(row.returns1Y) >= 0 ? '+' : ''}{Number(row.returns1Y || 0).toFixed(2)}%
        </span>
      ),
    },
    { header: 'Status', render: (row) => <StatusBadge status={row.isActive} /> },
    { header: 'Created', render: (row) => formatDate(row.createdAt) },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleToggleStatus(row, row.isActive ? 'deactivate' : 'activate')}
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
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">All Mutual Funds</h2>
          <p className="text-sm text-gray-500  mt-1">
            Manage all mutual funds ({mutualFunds.length} total)
          </p>
        </div>
        <button onClick={() => navigate('/admin/mutual-funds/add')} className="btn-primary inline-flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add MF
        </button>
      </div>

      {/* Filter Toggle */}
      <div className="flex items-center gap-2 flex-wrap animate-fade-in-down">
        {FILTERS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveFilter(key)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeFilter === key
                ? 'bg-primary text-white shadow-sm'
                : 'bg-[var(--bg-card)] text-gray-500  hover:text-gray-700  border border-[var(--border-color)]'
            }`}
          >
            {Icon && <Icon className="h-4 w-4" />}
            {label}
            <span className={`ml-1 text-xs ${activeFilter === key ? 'text-white/70' : 'text-gray-400 '}`}>
              ({getCount(key)})
            </span>
          </button>
        ))}
      </div>

      <Table
        columns={columns}
        data={filteredMFs}
        loading={loading}
        emptyTitle={`No ${activeFilter === 'ACTIVE' ? 'active' : activeFilter === 'INACTIVE' ? 'inactive' : ''} mutual funds found`}
        emptyDescription={
          activeFilter === 'ALL'
            ? 'Start by adding your first mutual fund.'
            : activeFilter === 'ACTIVE'
              ? 'All mutual funds are currently inactive.'
              : 'All mutual funds are currently active.'
        }
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={confirmToggleStatus}
        title={`${modalAction === 'activate' ? 'Activate' : 'Deactivate'} Mutual Fund`}
        message={`Are you sure you want to ${modalAction} "${selectedMF?.fundName}"?`}
        confirmText={modalAction === 'activate' ? 'Activate' : 'Deactivate'}
        confirmVariant={modalAction === 'activate' ? 'success' : 'danger'}
        loading={modalLoading}
      />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
