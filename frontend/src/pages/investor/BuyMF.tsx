import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ShoppingCart, Loader2, Search, TrendingUp, Activity, Wallet } from 'lucide-react';
import investorService from '../../services/investorService';
import Toast from '../../components/ui/Toast';
import { formatCurrency } from '../../utils/helpers';

const RISK_COLORS = {
  Low: 'text-emerald-600 bg-emerald-100 ',
  Moderate: 'text-yellow-600 bg-yellow-100 ',
  High: 'text-red-600 bg-red-100 ',
};

// @ts-nocheck
export default function BuyMF() {
  const location = useLocation();
  const preselectedMF = location.state?.mf;

  const [mutualFunds, setMutualFunds] = useState<any[]>([]);
  const [fundsLoading, setFundsLoading] = useState(true);
  const [form, setForm] = useState({
    mf_id: preselectedMF?.id ? String(preselectedMF.id) : '',
    amount: '',
  });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchMFs = async () => {
      try {
        const data = await investorService.getActiveMutualFunds();
        setMutualFunds(data.mutualFunds || []);
      } catch {
        setToast({ message: 'Failed to load mutual funds', type: 'error' });
      } finally {
        setFundsLoading(false);
      }
    };
    fetchMFs();
  }, []);

  const filteredMFs = mutualFunds.filter(
    (mf) =>
      mf.fundName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mf.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedMF = mutualFunds.find((mf) => mf.id === Number(form.mf_id));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.mf_id || !form.amount || Number(form.amount) <= 0) {
      setToast({ message: 'Please select a fund and enter a valid amount', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      const data = await investorService.buyMutualFund({
        mf_id: Number(form.mf_id),
        amount: Number(form.amount),
      });
      setToast({
        message: `Successfully invested ${formatCurrency(form.amount)} in ${selectedMF?.fundName}`,
        type: 'success',
      });
      setForm({ mf_id: '', amount: '' });
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to buy mutual fund',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const calculatedUnits = selectedMF && Number(form.amount) > 0
    ? (Number(form.amount) / Number(selectedMF.nav)).toFixed(4)
    : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">Buy Mutual Funds</h2>
          <p className="text-sm text-gray-500  mt-1">
            Invest in mutual funds by amount. Units are calculated based on current NAV.
          </p>
        </div>

        <div className="card">
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 " />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search mutual funds..."
                className="input-field pl-10"
              />
            </div>
          </div>

          {fundsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto space-y-1">
              {filteredMFs.map((mf) => (
                <button
                  key={mf.id}
                  onClick={() => setForm((prev) => ({ ...prev, mf_id: String(mf.id) }))}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-all ${
                    form.mf_id === String(mf.id)
                      ? 'bg-primary/10 border border-primary/30'
                      : 'hover:bg-gray-50  border border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{mf.fundName}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-500 ">{mf.category}</span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${RISK_COLORS[mf.riskLevel] || ''}`}>
                          <Activity className="h-2.5 w-2.5" />
                          {mf.riskLevel}
                        </span>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{formatCurrency(mf.nav)}</p>
                      <p className="text-[10px] text-gray-400">NAV</p>
                    </div>
                  </div>
                </button>
              ))}
              {filteredMFs.length === 0 && (
                <p className="text-center text-sm text-gray-500  py-4">No mutual funds found</p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="card sticky top-24">
          <div className="flex items-center gap-2 mb-4">
            <Wallet className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Investment Summary</h3>
          </div>

          {selectedMF && (
            <div className="mb-4 p-3 rounded-lg bg-gray-50  space-y-2">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{selectedMF.fundName}</p>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-medium text-gray-500  bg-gray-200  px-2 py-0.5 rounded">
                  {selectedMF.category}
                </span>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${RISK_COLORS[selectedMF.riskLevel] || ''}`}>
                  {selectedMF.riskLevel}
                </span>
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                NAV: {formatCurrency(selectedMF.nav)}
              </p>
              {selectedMF.returns1Y && (
                <p className={`text-xs ${Number(selectedMF.returns1Y) >= 0 ? 'text-success' : 'text-danger'}`}>
                  1Y Return: {Number(selectedMF.returns1Y) >= 0 ? '+' : ''}{Number(selectedMF.returns1Y).toFixed(2)}%
                </p>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                Investment Amount (₹)
              </label>
              <input
                type="number"
                value={form.amount}
                onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
                placeholder="Enter amount to invest"
                className="input-field"
                min={selectedMF?.minimumInvestment || 500}
                step="100"
              />
              {selectedMF && (
                <p className="text-xs text-gray-400  mt-1">
                  Min. investment: {formatCurrency(selectedMF.minimumInvestment || 500)}
                </p>
              )}
            </div>

            {calculatedUnits > 0 && (
              <div className="p-3 rounded-lg bg-gray-50  space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 ">Units Allotted</span>
                  <span className="font-semibold text-[var(--text-primary)]">{calculatedUnits}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-400 ">
                  <span>{formatCurrency(form.amount)} ÷ {formatCurrency(selectedMF?.nav)}</span>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary w-full inline-flex items-center justify-center gap-2"
              disabled={loading || !form.mf_id || !form.amount}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShoppingCart className="h-4 w-4" />
              )}
              {loading ? 'Processing...' : 'Invest Now'}
            </button>
          </form>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
