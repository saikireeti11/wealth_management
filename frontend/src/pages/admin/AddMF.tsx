import { useState } from 'react';
import { PlusCircle, Loader2 } from 'lucide-react';
import adminService from '../../services/adminService';

const CATEGORIES = [
  'Equity',
  'Debt',
  'Hybrid',
  'Money Market',
  'ELSS',
  'Sectoral',
  'Index',
  'Other',
];

const RISK_LEVELS = ['Low', 'Moderate', 'High'];

// @ts-nocheck
export default function AddMF() {
  const [form, setForm] = useState<any>({ fundName: '', category: 'Equity', nav: '', riskLevel: 'Moderate', returns1Y: '', returns3Y: '', returns5Y: '', expenseRatio: '', minimumInvestment: '500', fundManager: '', aum: '', });
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [apiError, setApiError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
    if (success) setSuccess('');
  };

  const validate = () => {
    const errs = {};
    if (!form.fundName?.trim()) errs.fundName = 'Fund name is required';
    if (!form.nav || Number(form.nav) <= 0) errs.nav = 'NAV must be greater than 0';
    if (!form.fundManager?.trim()) errs.fundManager = 'Fund manager is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setApiError('');
    try {
      const data = await adminService.addMutualFund({
        ...form,
        nav: Number(form.nav),
        returns1Y: form.returns1Y ? Number(form.returns1Y) : null,
        returns3Y: form.returns3Y ? Number(form.returns3Y) : null,
        returns5Y: form.returns5Y ? Number(form.returns5Y) : null,
        expenseRatio: form.expenseRatio ? Number(form.expenseRatio) : null,
        minimumInvestment: Number(form.minimumInvestment) || 500,
        aum: form.aum ? Number(form.aum) : null,
      });
      setSuccess(`Mutual Fund "${data.mutualFund?.fundName || form.fundName}" added successfully!`);
      setForm({
        fundName: '',
        category: 'Equity',
        nav: '',
        riskLevel: 'Moderate',
        returns1Y: '',
        returns3Y: '',
        returns5Y: '',
        expenseRatio: '',
        minimumInvestment: '500',
        fundManager: '',
        aum: '',
      });
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to add mutual fund');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Add Mutual Fund</h2>
        <p className="text-sm text-gray-500  mt-1">Add a new mutual fund to the platform</p>
      </div>

      <div className="card">
        {apiError && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-red-50  border border-red-200  text-red-700  text-sm">
            {apiError}
          </div>
        )}
        {success && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-emerald-50  border border-emerald-200  text-emerald-700  text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Fund Name */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">Fund Name *</label>
            <input
              type="text"
              name="fundName"
              value={form.fundName}
              onChange={handleChange}
              placeholder="e.g., SBI Small Cap Fund"
              className={`input-field ${errors.fundName ? 'border-danger' : ''}`}
            />
            {errors.fundName && <p className="mt-1 text-xs text-danger">{errors.fundName}</p>}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">Category</label>
            <select name="category" value={form.category} onChange={handleChange} className="input-field">
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Risk Level */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">Risk Level</label>
            <select name="riskLevel" value={form.riskLevel} onChange={handleChange} className="input-field">
              {RISK_LEVELS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          {/* NAV */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">NAV (₹) *</label>
            <input
              type="number"
              name="nav"
              value={form.nav}
              onChange={handleChange}
              placeholder="e.g., 102.45"
              step="0.01"
              min="0"
              className={`input-field ${errors.nav ? 'border-danger' : ''}`}
            />
            {errors.nav && <p className="mt-1 text-xs text-danger">{errors.nav}</p>}
          </div>

          {/* Fund Manager */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">Fund Manager *</label>
            <input
              type="text"
              name="fundManager"
              value={form.fundManager}
              onChange={handleChange}
              placeholder="e.g., R. Srinivasan"
              className={`input-field ${errors.fundManager ? 'border-danger' : ''}`}
            />
            {errors.fundManager && <p className="mt-1 text-xs text-danger">{errors.fundManager}</p>}
          </div>

          {/* Minimum Investment */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">Minimum Investment (₹)</label>
            <input
              type="number"
              name="minimumInvestment"
              value={form.minimumInvestment}
              onChange={handleChange}
              placeholder="500"
              step="100"
              min="0"
              className="input-field"
            />
          </div>

          {/* AUM */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">AUM (₹ Cr)</label>
            <input
              type="number"
              name="aum"
              value={form.aum}
              onChange={handleChange}
              placeholder="e.g., 50000"
              step="0.01"
              min="0"
              className="input-field"
            />
          </div>

          {/* Expense Ratio */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">Expense Ratio (%)</label>
            <input
              type="number"
              name="expenseRatio"
              value={form.expenseRatio}
              onChange={handleChange}
              placeholder="e.g., 1.05"
              step="0.01"
              min="0"
              max="100"
              className="input-field"
            />
          </div>

          {/* Returns */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">1Y Return (%)</label>
            <input
              type="number"
              name="returns1Y"
              value={form.returns1Y}
              onChange={handleChange}
              placeholder="e.g., 15.5"
              step="0.01"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">3Y Return (%)</label>
            <input
              type="number"
              name="returns3Y"
              value={form.returns3Y}
              onChange={handleChange}
              placeholder="e.g., 42.3"
              step="0.01"
              className="input-field"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">5Y Return (%)</label>
            <input
              type="number"
              name="returns5Y"
              value={form.returns5Y}
              onChange={handleChange}
              placeholder="e.g., 98.7"
              step="0.01"
              className="input-field"
            />
          </div>

          {/* Submit */}
          <div className="md:col-span-2 pt-2">
            <button
              type="submit"
              className="btn-primary w-full inline-flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
              {loading ? 'Adding Mutual Fund...' : 'Add Mutual Fund'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
