import { useState } from 'react';
import { PlusCircle, Loader2 } from 'lucide-react';
import adminService from '../../services/adminService';
import { getStockErrors } from '../../utils/validators';

export default function AddStock() {
  const [form, setForm] = useState({ stock_symbol: '', stock_name: '', sector: '', exchange: 'NSE', current_price: '' });
  const [errors, setErrors] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [apiError, setApiError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors?.[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = getStockErrors(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setApiError('');
    try {
      const data = await adminService.addStock({
        ...form,
        current_price: Number(form.current_price),
      });
      setSuccess(`Stock "${data.stock?.stock_symbol || form.stock_symbol}" added successfully!`);
      setForm({ stock_symbol: '', stock_name: '', sector: '', exchange: 'NSE', current_price: '' });
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to add stock');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Add New Stock</h2>
        <p className="text-sm text-gray-500  mt-1">Add a new stock to the trading platform</p>
      </div>

      <div className="card">
        {apiError && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-red-50  border border-red-200  text-red-700  text-sm">{apiError}</div>
        )}
        {success && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-emerald-50  border border-emerald-200  text-emerald-700  text-sm">{success}</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">Stock Symbol</label>
            <input
              type="text"
              name="stock_symbol"
              value={form.stock_symbol}
              onChange={handleChange}
              placeholder="e.g., RELIANCE"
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
              placeholder="e.g., Reliance Industries Ltd"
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
              placeholder="e.g., 2500.00"
              step="0.01"
              min="0"
              className={`input-field ${errors?.current_price ? 'border-danger' : ''}`}
            />
            {errors?.current_price && <p className="mt-1 text-xs text-danger">{errors.current_price}</p>}
          </div>
          <button type="submit" className="btn-primary w-full inline-flex items-center justify-center gap-2" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
            {loading ? 'Adding Stock...' : 'Add Stock'}
          </button>
        </form>
      </div>
    </div>
  );
}
