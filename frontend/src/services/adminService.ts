import api from './api';

export const adminService = {
  getDashboardStats: async () => {
    const [investors, stocks] = await Promise.all([
      api.get('/admin/all-investors'),
      api.get('/admin/stocks'),
    ]);
    return {
      totalInvestors: investors.data.totalInvestors,
      totalStocks: stocks.data.totalStocks,
      activeStocks: stocks.data.activeStocks || 0,
      investors: investors.data.investors,
      stocks: stocks.data.stocks,
    };
  },

  getAllInvestors: async () => {
    const response = await api.get('/admin/all-investors');
    return response.data;
  },

  getInvestorByPan: async (pan) => {
    const response = await api.get(`/admin/investor/${pan}`);
    return response.data;
  },

  activateUser: async (userId) => {
    const response = await api.patch(`/admin/activate-user/${userId}`);
    return response.data;
  },

  deactivateUser: async (userId) => {
    const response = await api.patch(`/admin/deactivate-user/${userId}`);
    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/delete-user/${userId}`);
    return response.data;
  },

  addStock: async (stockData) => {
    const response = await api.post('/admin/add-stock', stockData);
    return response.data;
  },

  getAllStocks: async () => {
    const response = await api.get('/admin/stocks');
    return response.data;
  },

  getStockById: async (stockId) => {
    const response = await api.get(`/admin/stock${stockId}`);
    return response.data;
  },

  updateStock: async (stockId, stockData) => {
    const response = await api.patch(`/admin/update-stock/${stockId}`, stockData);
    return response.data;
  },

  activateStock: async (stockId) => {
    const response = await api.patch(`/admin/activate-stock/${stockId}`);
    return response.data;
  },

  deactivateStock: async (stockId) => {
    const response = await api.patch(`/admin/deactivate-stock/${stockId}`);
    return response.data;
  },

  searchStock: async ({ symbol, name }: any) => {
    const params: Record<string, string> = {};
    if (symbol) params.symbol = symbol;
    if (name) params.name = name;
    const response = await api.get('/admin/search-stock', { params });
    return response.data;
  },

  // Mutual Fund Admin APIs
  addMutualFund: async (data) => {
    const response = await api.post('/admin/add-mf', data);
    return response.data;
  },

  getAllMutualFunds: async () => {
    const response = await api.get('/admin/mutual-funds');
    return response.data;
  },

  getMutualFundById: async (id) => {
    const response = await api.get(`/admin/mutual-fund/${id}`);
    return response.data;
  },

  updateMutualFund: async (id, data) => {
    const response = await api.put(`/admin/update-mf/${id}`, data);
    return response.data;
  },

  deleteMutualFund: async (id) => {
    const response = await api.delete(`/admin/delete-mf/${id}`);
    return response.data;
  },

  toggleMutualFundStatus: async (id) => {
    const response = await api.patch(`/admin/toggle-mf-status/${id}`);
    return response.data;
  },

  // Audit Log APIs
  getAllAuditLogs: async () => {
    const response = await api.get('/admin/audit-logs');
    return response.data;
  },

  filterAuditLogs: async (params) => {
    const response = await api.get('/admin/audit-logs/filter', { params });
    return response.data;
  },

  // Admin Holdings APIs
  getInvestorMFHoldings: async (pan) => {
    const response = await api.get(`/admin/holdings/mf/${pan}`);
    return response.data;
  },

  getInvestorStockHoldings: async (pan) => {
    const response = await api.get(`/admin/holdings/stocks/${pan}`);
    return response.data;
  },

  getInvestorBothHoldings: async (pan) => {
    const response = await api.get(`/admin/holdings/both/${pan}`);
    return response.data;
  },
};

export default adminService;
