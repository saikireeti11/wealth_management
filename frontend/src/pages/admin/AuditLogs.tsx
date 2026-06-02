import { useState, useEffect, useCallback } from 'react';
import { ClipboardList, Search, Filter, X } from 'lucide-react';
import Table from '../../components/ui/Table';
import StatusBadge from '../../components/ui/StatusBadge';
import adminService from '../../services/adminService';
import { formatDate } from '../../utils/helpers';

const MODULES = ['', 'AUTH', 'STOCKS', 'MUTUAL_FUNDS', 'PORTFOLIO', 'PROFILE'];
const ACTIONS = ['', 'LOGIN', 'FAILED_LOGIN', 'BUY_STOCK', 'SELL_STOCK', 'VIEW_STOCK_HOLDINGS', 'BUY_MUTUAL_FUND', 'SELL_MUTUAL_FUND', 'VIEW_MF_HOLDINGS', 'VIEW_PORTFOLIO'];

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Record<string, string>>({
    investor_name: '',
    investor_pan: '',
    action: '',
    module: '',
    from_date: '',
    to_date: '',
  });
  const [showFilters, setShowFilters] = useState(false);

  const fetchLogs = useCallback(async (applyFilters = false) => {
    setLoading(true);
    try {
      let data;
      if (applyFilters && (filters.investor_name || filters.investor_pan || filters.action || filters.module || filters.from_date || filters.to_date)) {
        const params: Record<string, string> = {};
        if (filters.investor_name) params.investor_name = filters.investor_name;
        if (filters.investor_pan) params.investor_pan = filters.investor_pan;
        if (filters.action) params.action = filters.action;
        if (filters.module) params.module = filters.module;
        if (filters.from_date) params.from_date = filters.from_date;
        if (filters.to_date) params.to_date = filters.to_date;
        data = await adminService.filterAuditLogs(params);
      } else {
        data = await adminService.getAllAuditLogs();
      }
      setLogs(data.logs || []);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [filters.investor_name, filters.investor_pan, filters.action, filters.module, filters.from_date, filters.to_date]);

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleFilter = () => {
    fetchLogs(true);
  };

  const clearFilters = () => {
    setFilters({ investor_name: '', investor_pan: '', action: '', module: '', from_date: '', to_date: '' });
  };

  const columns = [
    { header: 'Investor', render: (row) => (
      <div>
        <p className="font-medium text-sm text-[var(--text-primary)]">{row.investor_name || '—'}</p>
        <p className="text-xs text-gray-500 ">{row.investor_email || ''}</p>
      </div>
    )},
    { header: 'PAN', render: (row) => (
      <span className="font-mono text-xs">{row.investor_pan || '—'}</span>
    )},
    { header: 'Action', render: (row) => (
      <span className="font-medium text-xs px-2 py-1 rounded-lg bg-gray-100 ">{row.action}</span>
    )},
    { header: 'Module', render: (row) => (
      <span className="text-xs text-gray-500 ">{row.module || '—'}</span>
    )},
    { header: 'Description', render: (row) => (
      <span className="text-xs text-gray-600  max-w-xs truncate block">{row.description || '—'}</span>
    )},
    { header: 'Date', render: (row) => formatDate(row.created_at || row.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">Investor Audit Logs</h2>
          <p className="text-sm text-gray-500  mt-1">
            {logs.length > 0 ? `${logs.length} log entries` : 'Track every investor activity'}
          </p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`btn-secondary inline-flex items-center gap-2 text-sm ${showFilters ? 'bg-primary/10 text-primary border-primary/30' : ''}`}
        >
          <Filter className="h-4 w-4" />
          Filters
          {(filters.investor_name || filters.investor_pan || filters.action || filters.module || filters.from_date || filters.to_date) && (
            <span className="w-2 h-2 rounded-full bg-primary" />
          )}
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="card animate-fade-in-down">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500  mb-1">Investor Name</label>
              <input
                type="text"
                value={filters.investor_name}
                onChange={(e) => setFilters((prev) => ({ ...prev, investor_name: e.target.value }))}
                placeholder="Search by name"
                className="input-field text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500  mb-1">PAN</label>
              <input
                type="text"
                value={filters.investor_pan}
                onChange={(e) => setFilters((prev) => ({ ...prev, investor_pan: e.target.value.toUpperCase() }))}
                placeholder="ABCDE1234F"
                className="input-field text-sm uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500  mb-1">Action</label>
              <select value={filters.action} onChange={(e) => setFilters((prev) => ({ ...prev, action: e.target.value }))} className="input-field text-sm">
                {ACTIONS.map((a) => (
                  <option key={a} value={a}>{a || 'All Actions'}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500  mb-1">Module</label>
              <select value={filters.module} onChange={(e) => setFilters((prev) => ({ ...prev, module: e.target.value }))} className="input-field text-sm">
                {MODULES.map((m) => (
                  <option key={m} value={m}>{m || 'All Modules'}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500  mb-1">From Date</label>
              <input
                type="date"
                value={filters.from_date}
                onChange={(e) => setFilters((prev) => ({ ...prev, from_date: e.target.value }))}
                className="input-field text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500  mb-1">To Date</label>
              <input
                type="date"
                value={filters.to_date}
                onChange={(e) => setFilters((prev) => ({ ...prev, to_date: e.target.value }))}
                className="input-field text-sm"
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleFilter} className="btn-primary inline-flex items-center gap-2 text-sm">
              <Search className="h-4 w-4" /> Apply Filters
            </button>
            <button onClick={clearFilters} className="btn-secondary inline-flex items-center gap-2 text-sm">
              <X className="h-4 w-4" /> Clear
            </button>
          </div>
        </div>
      )}

      <Table
        columns={columns}
        data={logs}
        loading={loading}
        emptyTitle="No audit logs found"
        emptyDescription="Investor actions will appear here once they start using the platform. Try adjusting your filters."
      />
    </div>
  );
}
