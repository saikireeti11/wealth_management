import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Pencil, Power, PowerOff, Plus, CheckCircle, XCircle } from 'lucide-react';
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

export default function AllStocks() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);
  const [modalAction, setModalAction] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const fetchStocks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getAllStocks();
      setStocks(data.stocks || []);
    } catch (err) {
      setToast({ message: 'Failed to fetch stocks', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStocks();
  }, [fetchStocks]);

  const activeCount = useMemo(() => stocks.filter((s) => s.isActive).length, [stocks]);
  const inactiveCount = useMemo(() => stocks.filter((s) => !s.isActive).length, [stocks]);

  const filteredStocks = useMemo(() => {
    if (activeFilter === 'ACTIVE') return stocks.filter((s) => s.isActive);
    if (activeFilter === 'INACTIVE') return stocks.filter((s) => !s.isActive);
    return stocks;
  }, [stocks, activeFilter]);

  const getCount = (key) => {
    if (key === 'ALL') return stocks.length;
    if (key === 'ACTIVE') return activeCount;
    return inactiveCount;
  };

  const handleToggleStatus = (stock, action) => {
    setSelectedStock(stock);
    setModalAction(action);
    setModalOpen(true);
  };

  const confirmToggleStatus = async () => {
    setModalLoading(true);
    try {
      if (modalAction === 'activate') {
        await adminService.activateStock(selectedStock.id);
        setToast({ message: `Stock ${selectedStock.stock_symbol} activated`, type: 'success' });
      } else {
        await adminService.deactivateStock(selectedStock.id);
        setToast({ message: `Stock ${selectedStock.stock_symbol} deactivated`, type: 'success' });
      }
      setModalOpen(false);
      fetchStocks();
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Operation failed', type: 'error' });
    } finally {
      setModalLoading(false);
    }
  };

  const columns = [
    { header: 'Symbol', render: (row) => <span className="font-semibold">{row.stock_symbol}</span> },
    { header: 'Name', accessor: 'stock_name' },
    { header: 'Price', render: (row) => formatCurrency(row.current_price) },
    { header: 'Status', render: (row) => <StatusBadge status={row.isActive} /> },
    { header: 'Created', render: (row) => formatDate(row.createdAt) },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(`/admin/stocks/details/${row.id}`)}
            className="p-1.5 rounded-lg text-gray-400  hover:text-primary hover:bg-primary/10 transition-colors"
            title="View Details"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => navigate(`/admin/stocks/edit/${row.id}`, { state: { stock: row } })}
            className="p-1.5 rounded-lg text-gray-400  hover:text-primary hover:bg-primary/10 transition-colors"
            title="Edit"
          >
            <Pencil className="h-4 w-4" />
          </button>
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
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">All Stocks</h2>
          <p className="text-sm text-gray-500  mt-1">Manage all stocks ({stocks.length} total)</p>
        </div>
        <button onClick={() => navigate('/admin/stocks/add')} className="btn-primary inline-flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add Stock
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
        data={filteredStocks}
        loading={loading}
        emptyTitle={`No ${activeFilter === 'ACTIVE' ? 'active' : activeFilter === 'INACTIVE' ? 'inactive' : ''} stocks found`}
        emptyDescription={
          activeFilter === 'ALL'
            ? 'Start by adding your first stock.'
            : activeFilter === 'ACTIVE'
              ? 'All stocks are currently inactive.'
              : 'All stocks are currently active.'
        }
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={confirmToggleStatus}
        title={`${modalAction === 'activate' ? 'Activate' : 'Deactivate'} Stock`}
        message={`Are you sure you want to ${modalAction} "${selectedStock?.stock_name}" (${selectedStock?.stock_symbol})?`}
        confirmText={modalAction === 'activate' ? 'Activate' : 'Deactivate'}
        confirmVariant={modalAction === 'activate' ? 'success' : 'danger'}
        loading={modalLoading}
      />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
