import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import PageTransition from '../common/PageTransition';
import {
  LayoutDashboard,
  PieChart,
  Database,
  ArrowLeftRight,
  ShoppingCart,
  DollarSign,
  LineChart,
  User,
  TrendingUp,
  BarChart3,
  Wallet,
} from 'lucide-react';
import Sidebar from './Sidebar';
import Header from './Header';

const investorLinks = [
  { path: '/investor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/investor/portfolio', label: 'Portfolio', icon: PieChart },
  // Stock Links
  { path: '/investor/holdings', label: 'Stock Holdings', icon: Database },
  { path: '/investor/buy', label: 'Buy Stock', icon: ShoppingCart },
  { path: '/investor/sell', label: 'Sell Stock', icon: DollarSign },
  { path: '/investor/transactions', label: 'Stock Transactions', icon: ArrowLeftRight },
  { path: '/investor/market', label: 'Market Stocks', icon: LineChart },
  // MF Links
  { path: '/investor/market-mf', label: 'Market MFs', icon: TrendingUp },
  { path: '/investor/buy-mf', label: 'Buy MF', icon: Wallet },
  { path: '/investor/sell-mf', label: 'Sell MF', icon: DollarSign },
  { path: '/investor/mf-holdings', label: 'MF Holdings', icon: BarChart3 },
  { path: '/investor/mf-transactions', label: 'MF Transactions', icon: ArrowLeftRight },
  { path: '/investor/profile', label: 'Profile', icon: User },
];

export default function InvestorLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)] flex">
      <Sidebar links={investorLinks} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header title="Investor Dashboard" onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 px-4 lg:px-6 py-5 lg:py-6 overflow-auto">
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </main>
      </div>
    </div>
  );
}
