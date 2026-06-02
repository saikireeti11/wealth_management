import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { Save, Loader2, ArrowLeft } from 'lucide-react';
import adminService from '../../services/adminService';
import { getStockErrors } from '../../utils/validators';
import Toast from '../../components/ui/Toast';

export default function EditStock() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const stockFromState = location.state?.stock;

  const [form, setForm] = useState({
    stock_symbol: '',
    stock_name: '',
    sector: '',
    exchange: 'NSE',
    current_price: '',
  });
  const [errors, setErrors] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!stockFromState);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (stockFromState) {
      setForm({
        stock_symbol: stockFromState.stock_symbol || '',
        stock_name: stockFromState.stock_name || '',
        sector: stockFromState.sector || '',
        exchange: stockFromState.exchange || 'NSE',
        current_price: stockFromState.current_price || '',
      });
    } else if (id) {
      const fetchStock = async () => {
        try {
          const data = await adminService.getStockById(id);
          const stock = data.stock || data;
          setForm({
            stock_symbol: stock.stock_symbol || '',
            stock_name: stock.stock_name || '',
            sector: stock.sector || '',
            exchange: stock.exchange || 'NSE',
            current_price: stock.current_price || '',
          });
        } catch {
          setToast({ message: 'Failed to fetch stock details', type: 'error' });
        } finally {
          setFetching(false);
        }
      };
      fetchStock();
    }
  }, [id, stockFromState]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors?.[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = getStockErrors(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      await adminService.updateStock(id, {
        ...form,
        current_price: Number(form.current_price),
      });
      setToast({ message: 'Stock updated successfully!', type: 'success' });
      setTimeout(() => navigate('/admin/stocks'), 1500);
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to update stock',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/admin/stocks')} className="btn-secondary p-2">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">Edit Stock</h2>
          <p className="text-sm text-gray-500  mt-1">Update stock details</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">Stock Symbol</label>
            <input
              type="text"
              name="stock_symbol"
              value={form.stock_symbol}
              onChange={handleChange}
              className={`input-field uppercase ${errors?.stock_symbol ? 'border-danger' : ''}`}
            />
            {errors?.stock_symbol && <p className="mt-1 text-xs text-danger">{errors.stock_symbol}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">Stock Name</label>
            <input
              type="text"
              name="stock_name"
              value={form.stock_name}
              onChange={handleChange}
              className={`input-field ${errors?.stock_name ? 'border-danger' : ''}`}
            />
            {errors?.stock_name && <p className="mt-1 text-xs text-danger">{errors.stock_name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">Sector</label>
            <input
              type="text"
              name="sector"
              value={form.sector}
              onChange={handleChange}
              placeholder="e.g., Technology, Finance, Healthcare"
              className={`input-field ${errors?.sector ? 'border-danger' : ''}`}
            />
            {errors?.sector && <p className="mt-1 text-xs text-danger">{errors.sector}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">Exchange</label>
            <select
              name="exchange"
              value={form.exchange}
              onChange={handleChange}
              className="input-field"
            >
              <option value="NSE">NSE</option>
              <option value="BSE">BSE</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">Current Price (₹)</label>
            <input
              type="number"
              name="current_price"
              value={form.current_price}
              onChange={handleChange}
              step="0.01"
              min="0"
              className={`input-field ${errors?.current_price ? 'border-danger' : ''}`}
            />
            {errors?.current_price && <p className="mt-1 text-xs text-danger">{errors.current_price}</p>}
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/admin/stocks')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary inline-flex items-center gap-2" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
