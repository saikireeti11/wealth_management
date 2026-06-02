import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Power, PowerOff, Loader2, Calendar, Building2, Hash, DollarSign, Tag, Globe, User } from 'lucide-react';
import StatusBadge from '../../components/ui/StatusBadge';
import Modal from '../../components/ui/Modal';
import Toast from '../../components/ui/Toast';
import adminService from '../../services/adminService';
import { formatCurrency, formatDate } from '../../utils/helpers';

export default function StockDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [stock, setStock] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchStock = async () => {
    setLoading(true);
    try {
      const data = await adminService.getStockById(id);
      setStock(data.stock || data);
    } catch {
      setToast({ message: 'Failed to fetch stock details', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStock();
  }, [id]);

  const handleToggleStatus = () => {
    setModalAction(stock.isActive ? 'deactivate' : 'activate');
    setModalOpen(true);
  };

  const confirmToggleStatus = async () => {
    setModalLoading(true);
    try {
      if (modalAction === 'activate') {
        await adminService.activateStock(stock.id);
        setToast({ message: `${stock.stock_symbol} activated`, type: 'success' });
      } else {
        await adminService.deactivateStock(stock.id);
        setToast({ message: `${stock.stock_symbol} deactivated`, type: 'success' });
      }
      setModalOpen(false);
      fetchStock();
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Operation failed', type: 'error' });
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!stock) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 ">Stock not found</p>
        <button onClick={() => navigate('/admin/stocks')} className="btn-secondary mt-4">
          Back to Stocks
        </button>
      </div>
    );
  }

  const details = [
    { label: 'Stock Symbol', value: stock.stock_symbol, icon: Hash },
    { label: 'Stock Name', value: stock.stock_name, icon: Tag },
    { label: 'Sector', value: stock.sector || '—', icon: Building2 },
    { label: 'Exchange', value: stock.exchange || 'NSE', icon: Globe },
    { label: 'Current Price', value: formatCurrency(stock.current_price), icon: DollarSign },
    { label: 'Status', value: <StatusBadge status={stock.isActive} />, icon: Power },
    { label: 'Created By (Admin ID)', value: stock.created_by, icon: User },
    { label: 'Created At', value: formatDate(stock.createdAt), icon: Calendar },
    { label: 'Last Updated', value: formatDate(stock.updatedAt), icon: Calendar },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/admin/stocks')} className="btn-secondary p-2">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Stock Details</h2>
            <p className="text-sm text-gray-500  mt-1">{stock.stock_symbol} — {stock.stock_name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(`/admin/stocks/edit/${stock.id}`, { state: { stock } })}
            className="btn-secondary inline-flex items-center gap-2"
          >
            <Pencil className="h-4 w-4" /> Edit
          </button>
          <button
            onClick={handleToggleStatus}
            className={`btn-secondary inline-flex items-center gap-2 ${
              stock.isActive ? 'text-danger' : 'text-success'
            }`}
          >
            {stock.isActive ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
            {stock.isActive ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      </div>

      <div className="card divide-y divide-[var(--border-color)]">
        {details.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-4 px-6 py-4">
            <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-primary/10 text-primary shrink-0">
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-500  uppercase tracking-wider">{label}</p>
              <div className="mt-0.5 text-sm font-medium text-[var(--text-primary)]">{value}</div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={confirmToggleStatus}
        title={`${modalAction === 'activate' ? 'Activate' : 'Deactivate'} Stock`}
        message={`Are you sure you want to ${modalAction} "${stock.stock_name}" (${stock.stock_symbol})?`}
        confirmText={modalAction === 'activate' ? 'Activate' : 'Deactivate'}
        confirmVariant={modalAction === 'activate' ? 'success' : 'danger'}
        loading={modalLoading}
      />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
