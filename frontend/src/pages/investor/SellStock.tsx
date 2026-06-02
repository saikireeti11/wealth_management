import { useState, useEffect } from 'react';
import { DollarSign, Loader2 } from 'lucide-react';
import investorService from '../../services/investorService';
import Toast from '../../components/ui/Toast';
import { formatCurrency } from '../../utils/helpers';

export default function SellStock() {
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ stock_id: '', quantity: '' });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const fetchHoldings = async () => {
      try {
        const data = await investorService.getHoldings();
        setHoldings(data.holdings || []);
      } catch {
        setHoldings([]);
      } finally {
        setLoading(false);
      }
    };
    fetchHoldings();
  }, []);

  const selectedHolding = holdings.find((h) => h.stock_id === Number(form.stock_id));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.stock_id || !form.quantity) {
      setToast({ message: 'Please select a holding and enter quantity', type: 'error' });
      return;
    }
    if (Number(form.quantity) > (selectedHolding?.quantity || 0)) {
      setToast({ message: 'Insufficient shares in holding', type: 'error' });
      return;
    }
    setSubmitting(true);
    try {
      await investorService.sellStock({
        stock_id: Number(form.stock_id),
        quantity: Number(form.quantity),
      });
      setToast({
        message: `Successfully sold ${form.quantity} shares of ${selectedHolding?.stock_symbol}`,
        type: 'success',
      });
      setForm({ stock_id: '', quantity: '' });
      // Refresh holdings
      const data = await investorService.getHoldings();
      setHoldings(data.holdings || []);
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to sell stock',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">Sell Stocks</h2>
          <p className="text-sm text-gray-500  mt-1">Select a holding to sell shares</p>
        </div>

        <div className="card">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : holdings.length === 0 ? (
            <p className="text-center text-sm text-gray-500  py-8">
              You have no holdings to sell. Buy stocks first.
            </p>
          ) : (
            <div className="space-y-1">
              {holdings.map((holding) => (
                <button
                  key={holding.id}
                  onClick={() => setForm((prev) => ({ ...prev, stock_id: String(holding.stock_id) }))}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-all ${
                    form.stock_id === String(holding.stock_id)
                      ? 'bg-primary/10 border border-primary/30'
                      : 'hover:bg-gray-50  border border-transparent'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{holding.stock_symbol}</p>
                    <p className="text-xs text-gray-500 ">{holding.stock_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{holding.quantity} shares</p>
                    <p className="text-xs text-gray-500 ">{formatCurrency(holding.average_buy_price)} avg</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="card sticky top-24">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Sell Summary</h3>
          {selectedHolding && (
            <div className="mb-4 p-3 rounded-lg bg-gray-50 ">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{selectedHolding.stock_symbol}</p>
              <p className="text-xs text-gray-500 ">{selectedHolding.stock_name}</p>
              <p className="text-xs text-gray-500  mt-1">
                Available: {selectedHolding.quantity} shares
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">Quantity to Sell</label>
              <input
                type="number"
                value={form.quantity}
                onChange={(e) => setForm((prev) => ({ ...prev, quantity: e.target.value }))}
                placeholder="Enter quantity"
                className="input-field"
                min="1"
                max={selectedHolding?.quantity || 0}
              />
            </div>

            <button
              type="submit"
              className="btn-danger w-full inline-flex items-center justify-center gap-2"
              disabled={submitting || !form.stock_id || !form.quantity}
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <DollarSign className="h-4 w-4" />
              )}
              {submitting ? 'Processing...' : 'Sell Now'}
            </button>
          </form>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
