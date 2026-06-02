import { useState, useEffect } from 'react';
import { ShoppingCart, Loader2, Search } from 'lucide-react';
import investorService from '../../services/investorService';
import Toast from '../../components/ui/Toast';
import { formatCurrency } from '../../utils/helpers';

export default function BuyStock() {
  const [stocks, setStocks] = useState([]);
  const [stocksLoading, setStocksLoading] = useState(true);
  const [form, setForm] = useState({ stock_id: '', quantity: '' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchStocks = async () => {
      try {
        const data = await investorService.getActiveStocks();
        setStocks(data.stocks || []);
      } catch {
        setToast({ message: 'Failed to load stocks', type: 'error' });
      } finally {
        setStocksLoading(false);
      }
    };
    fetchStocks();
  }, []);

  const filteredStocks = stocks.filter(
    (s) =>
      s.stock_symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.stock_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedStock = stocks.find((s) => s.id === Number(form.stock_id));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.stock_id || !form.quantity) {
      setToast({ message: 'Please select a stock and enter quantity', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      const stock = stocks.find((s) => s.id === Number(form.stock_id));
      await investorService.buyStock({
        stock_id: form.stock_id,
        quantity: Number(form.quantity),
      });
      setToast({
        message: `Successfully bought ${form.quantity} shares of ${stock?.stock_symbol}`,
        type: 'success',
      });
      setForm({ stock_id: '', quantity: '' });
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to buy stock',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = selectedStock && form.quantity
    ? Number(form.quantity) * Number(selectedStock.current_price)
    : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">Buy Stocks</h2>
          <p className="text-sm text-gray-500  mt-1">Select a stock and quantity to purchase</p>
        </div>

        <div className="card">
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 " />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search stocks..."
                className="input-field pl-10"
              />
            </div>
          </div>

          {stocksLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="max-h-64 overflow-y-auto space-y-1">
              {filteredStocks.map((stock) => (
                <button
                  key={stock.id}
                  onClick={() => setForm((prev) => ({ ...prev, stock_id: String(stock.id) }))}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-all ${
                    form.stock_id === String(stock.id)
                      ? 'bg-primary/10 border border-primary/30'
                      : 'hover:bg-gray-50  border border-transparent'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{stock.stock_symbol}</p>
                    <p className="text-xs text-gray-500 ">{stock.stock_name}</p>
                  </div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{formatCurrency(stock.current_price)}</p>
                </button>
              ))}
              {filteredStocks.length === 0 && (
                <p className="text-center text-sm text-gray-500  py-4">No stocks found</p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="card sticky top-24">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Order Summary</h3>
          {selectedStock && (
            <div className="mb-4 p-3 rounded-lg bg-gray-50 ">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{selectedStock.stock_symbol}</p>
              <p className="text-xs text-gray-500">{selectedStock.stock_name}</p>
              <p className="text-sm font-medium text-[var(--text-primary)] mt-1">₹{Number(selectedStock.current_price).toFixed(2)} / share</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">Quantity</label>
              <input
                type="number"
                value={form.quantity}
                onChange={(e) => setForm((prev) => ({ ...prev, quantity: e.target.value }))}
                placeholder="Enter quantity"
                className="input-field"
                min="1"
              />
            </div>

            {totalAmount > 0 && (
              <div className="p-3 rounded-lg bg-gray-50  space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 ">Total Amount</span>
                  <span className="font-semibold text-[var(--text-primary)]">{formatCurrency(totalAmount)}</span>
                </div>
                {selectedStock && Number(form.quantity) > 0 && (
                  <div className="flex justify-between text-xs text-gray-400 ">
                    <span>{form.quantity} × {formatCurrency(selectedStock.current_price)}</span>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary w-full inline-flex items-center justify-center gap-2"
              disabled={loading || !form.stock_id || !form.quantity}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShoppingCart className="h-4 w-4" />
              )}
              {loading ? 'Processing...' : 'Buy Now'}
            </button>
          </form>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
