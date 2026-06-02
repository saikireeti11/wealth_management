import api from './api';

export const investorService = {
  getActiveStocks: async () => {
    const response = await api.get('/investor/stocks');
    return response.data;
  },

  buyStock: async (stockData) => {
    const response = await api.post('/investor/buy-stock', stockData);
    return response.data;
  },

  sellStock: async (stockData) => {
    const response = await api.post('/investor/sell-stock', stockData);
    return response.data;
  },

  getHoldings: async () => {
    const response = await api.get('/investor/holdings');
    return response.data;
  },

  getTransactions: async () => {
    const response = await api.get('/investor/transactions');
    return response.data;
  },

  getTransactionById: async (transactionId) => {
    const response = await api.get(`/investor/transaction/${transactionId}`);
    return response.data;
  },

  getBuyTransactions: async () => {
    const response = await api.get('/investor/buy-transactions');
    return response.data;
  },

  getSellTransactions: async () => {
    const response = await api.get('/investor/sell-transactions');
    return response.data;
  },

  // Mutual Fund APIs
  getActiveMutualFunds: async () => {
    const response = await api.get('/investor/active-mutual-funds');
    return response.data;
  },

  buyMutualFund: async (data) => {
    const response = await api.post('/investor/buy-mf', data);
    return response.data;
  },

  sellMutualFund: async (data) => {
    const response = await api.post('/investor/sell-mf', data);
    return response.data;
  },

  getMFHoldings: async () => {
    const response = await api.get('/holdings/mf');
    return response.data;
  },

  getMFTransactions: async () => {
    const response = await api.get('/investor/mf-transactions');
    return response.data;
  },
};

export default investorService;
