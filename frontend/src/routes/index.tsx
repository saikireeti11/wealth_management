import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminRoute, InvestorRoute } from '../components/common/ProtectedRoute';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import AdminLayout from '../components/layout/AdminLayout';
import InvestorLayout from '../components/layout/InvestorLayout';

// Auth Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';

// Admin Pages
import AdminDashboard from '../pages/admin/Dashboard';
import AddStock from '../pages/admin/AddStock';
import AllStocks from '../pages/admin/AllStocks';

import SearchStock from '../pages/admin/SearchStock';
import EditStock from '../pages/admin/EditStock';
import StockDetails from '../pages/admin/StockDetails';
import AuditLogs from '../pages/admin/AuditLogs';
import Investors from '../pages/admin/Investors';
import AdminTransactions from '../pages/admin/Transactions';
import AddMF from '../pages/admin/AddMF';
import AllMFs from '../pages/admin/AllMFs';

// Investor Pages
import InvestorDashboard from '../pages/investor/Dashboard';
import Portfolio from '../pages/investor/Portfolio';
import Holdings from '../pages/investor/Holdings';
import BuyStock from '../pages/investor/BuyStock';
import SellStock from '../pages/investor/SellStock';
import Transactions from '../pages/investor/Transactions';
import MarketStocks from '../pages/investor/MarketStocks';
import Profile from '../pages/investor/Profile';
import MarketMFs from '../pages/investor/MarketMFs';
import BuyMF from '../pages/investor/BuyMF';
import SellMF from '../pages/investor/SellMF';
import MFHoldings from '../pages/investor/MFHoldings';
import MFTransactions from '../pages/investor/MFTransactions';

export default function AppRoutes() {
  return (
    <ErrorBoundary>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="stocks/add" element={<AddStock />} />
          <Route path="stocks" element={<AllStocks />} />
          <Route path="stocks/active" element={<Navigate to="/admin/stocks" replace />} />
          <Route path="stocks/inactive" element={<Navigate to="/admin/stocks" replace />} />
          <Route path="stocks/search" element={<SearchStock />} />
          <Route path="stocks/details/:id" element={<StockDetails />} />
          <Route path="stocks/edit/:id" element={<EditStock />} />
          <Route path="audit-logs" element={<AuditLogs />} />
          <Route path="investors" element={<Investors />} />
          <Route path="transactions" element={<AdminTransactions />} />
          <Route path="mutual-funds/add" element={<AddMF />} />
          <Route path="mutual-funds" element={<AllMFs />} />
        </Route>

        {/* Investor Routes */}
        <Route
          path="/investor"
          element={
            <InvestorRoute>
              <InvestorLayout />
            </InvestorRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<InvestorDashboard />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="holdings" element={<Holdings />} />
          <Route path="buy" element={<BuyStock />} />
          <Route path="sell" element={<SellStock />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="transactions/buy" element={<Navigate to=".." replace />} />
          <Route path="transactions/sell" element={<Navigate to=".." replace />} />
          <Route path="market" element={<MarketStocks />} />
          <Route path="profile" element={<Profile />} />
          <Route path="market-mf" element={<MarketMFs />} />
          <Route path="buy-mf" element={<BuyMF />} />
          <Route path="sell-mf" element={<SellMF />} />
          <Route path="mf-holdings" element={<MFHoldings />} />
          <Route path="mf-transactions" element={<MFTransactions />} />
        </Route>

        {/* Default Redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}
