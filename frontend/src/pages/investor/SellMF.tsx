import { useState, useEffect } from 'react';
import { DollarSign, Loader2 } from 'lucide-react';
import investorService from '../../services/investorService';
import Toast from '../../components/ui/Toast';
import { formatCurrency } from '../../utils/helpers';

export default function SellMF() {
  const [holdings, setHoldings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sellMode, setSellMode] = useState('units'); // 'units' | 'amount'
  const [form, setForm] = useState<Record<string, string>>({ mf_id: '', units: '', amount: '' });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const fetchHoldings = async () => {
      try {
        const data = await investorService.getMFHoldings();
        setHoldings(data.mutualFunds || []);
      } catch {
        setHoldings([]);
      } finally {
        setLoading(false);
      }
    };
    fetchHoldings();
  }, []);

  const selectedHolding = holdings.find((h) => h.mf_id === Number(form.mf_id));
  const availableUnits = selectedHolding?.total_units || 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.mf_id) {
      setToast({ message: 'Please select a holding', type: 'error' });
      return;
    }

    const requestData: any = { mf_id: Number(form.mf_id) };

    if (sellMode === 'units') {
      if (!form.units || Number(form.units) <= 0) {
        setToast({ message: 'Please enter valid units to sell', type: 'error' });
        return;
      }
      if (Number(form.units) > availableUnits) {
        setToast({ message: `Insufficient units. Available: ${availableUnits.toFixed(4)}`, type: 'error' });
        return;
      }
      requestData.units = Number(form.units);
    } else {
      if (!form.amount || Number(form.amount) <= 0) {
        setToast({ message: 'Please enter a valid amount', type: 'error' });
        return;
      }
      requestData.amount = Number(form.amount);
    }

    setSubmitting(true);
    try {
      await investorService.sellMutualFund(requestData);
      const redeemedValue = sellMode === 'units'
        ? formatCurrency(Number(form.units) * selectedHolding.current_nav)
        : formatCurrency(form.amount);

      setToast({
        message: `Successfully sold ${sellMode === 'units' ? form.units + ' units' : redeemedValue} of ${selectedHolding?.fund_name}`,
        type: 'success',
      });
      setForm({ mf_id: '', units: '', amount: '' });

      // Refresh holdings
      const data = await investorService.getMFHoldings();
      setHoldings(data.mutualFunds || []);
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to sell mutual fund',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const estimatedAmount = selectedHolding && form.units
    ? Number(form.units) * selectedHolding.current_nav
    : 0;

  const estimatedUnits = selectedHolding && form.amount
    ? Number(form.amount) / selectedHolding.current_nav
    : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">Sell Mutual Funds</h2>
          <p className="text-sm text-gray-500  mt-1">
            Redeem your mutual fund units. Sell by units or by amount.
          </p>
        </div>

        <div className="card">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : holdings.length === 0 ? (
            <p className="text-center text-sm text-gray-500  py-8">
              You have no mutual fund holdings to sell. Invest first.
            </p>
          ) : (
            <div className="space-y-1">
              {holdings.map((h) => (
                <button
                  key={h.mf_id}
                  onClick={() => setForm((prev) => ({ ...prev, mf_id: String(h.mf_id) }))}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-all ${
                    form.mf_id === String(h.mf_id)
                      ? 'bg-primary/10 border border-primary/30'
                      : 'hover:bg-gray-50  border border-transparent'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{h.fund_name}</p>
                    <p className="text-xs text-gray-500 ">{h.category || ''}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{h.total_units?.toFixed(4)} units</p>
                    <p className="text-xs text-gray-500 ">{formatCurrency(h.current_nav)} / unit</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="card sticky top-24">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Redeem Summary</h3>

          {selectedHolding && (
            <div className="mb-4 p-3 rounded-lg bg-gray-50 ">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{selectedHolding.fund_name}</p>
              <div className="mt-1 space-y-1">
                <p className="text-xs text-gray-500 ">
                  Available: {selectedHolding.total_units?.toFixed(4)} units
                </p>
                <p className="text-xs text-gray-500 ">
                  Current NAV: {formatCurrency(selectedHolding.current_nav)}
                </p>
                <p className="text-xs text-gray-500 ">
                  Invested: {formatCurrency(selectedHolding.invested_amount)}
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Sell Mode Toggle */}
            <div className="flex gap-1 bg-gray-100  rounded-lg p-1">
              <button
                type="button"
                onClick={() => setSellMode('units')}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  sellMode === 'units'
                    ? 'bg-white  text-primary shadow-sm'
                    : 'text-gray-500 '
                }`}
              >
                By Units
              </button>
              <button
                type="button"
                onClick={() => setSellMode('amount')}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  sellMode === 'amount'
                    ? 'bg-white  text-primary shadow-sm'
                    : 'text-gray-500 '
                }`}
              >
                By Amount
              </button>
            </div>

            {sellMode === 'units' ? (
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                  Units to Sell
                </label>
                <input
                  type="number"
                  value={form.units}
                  onChange={(e) => setForm((prev) => ({ ...prev, units: e.target.value }))}
                  placeholder="Enter units"
                  className="input-field"
                  step="0.0001"
                  min="0"
                  max={availableUnits || 0}
                />
                {estimatedAmount > 0 && (
                  <p className="text-xs text-gray-500  mt-1">
                    Est. amount: {formatCurrency(estimatedAmount)}
                  </p>
                )}
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                  Amount to Redeem (₹)
                </label>
                <input
                  type="number"
                  value={form.amount}
                  onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
                  placeholder="Enter amount"
                  className="input-field"
                  step="100"
                  min="0"
                />
                {estimatedUnits > 0 && (
                  <p className="text-xs text-gray-500  mt-1">
                    Est. units: {estimatedUnits.toFixed(4)}
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              className="btn-danger w-full inline-flex items-center justify-center gap-2"
              disabled={submitting || !form.mf_id}
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <DollarSign className="h-4 w-4" />
              )}
              {submitting ? 'Processing...' : 'Redeem Now'}
            </button>
          </form>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
