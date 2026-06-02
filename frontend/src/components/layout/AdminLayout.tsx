import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import PageTransition from '../common/PageTransition';
import {
  LayoutDashboard,
  PlusCircle,
  Briefcase,
  Search,
  ClipboardList,
  Users,
  ArrowLeftRight,
  TrendingUp,
  Plus,
} from 'lucide-react';
import Sidebar from './Sidebar';
import Header from './Header';

const adminLinks = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/stocks/add', label: 'Add Stock', icon: PlusCircle },
  { path: '/admin/stocks', label: 'All Stocks', icon: Briefcase },
  { path: '/admin/mutual-funds/add', label: 'Add MF', icon: Plus },
  { path: '/admin/mutual-funds', label: 'All MFs', icon: TrendingUp },
  { path: '/admin/stocks/search', label: 'Search Stock', icon: Search },
  { path: '/admin/audit-logs', label: 'Audit Logs', icon: ClipboardList },
  { path: '/admin/investors', label: 'Investors', icon: Users },
  { path: '/admin/transactions', label: 'Transactions', icon: ArrowLeftRight },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)] flex">
      <Sidebar links={adminLinks} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header title="Admin Dashboard" onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 px-4 lg:px-6 py-5 lg:py-6 overflow-auto">
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </main>
      </div>
    </div>
  );
}
