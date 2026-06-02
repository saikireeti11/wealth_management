import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { X, LogOut, TrendingUp } from 'lucide-react';

export default function Sidebar({ links, isOpen, onClose }: any) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-full w-60 bg-[var(--bg-card)] border-r border-[var(--border-color)] transform transition-all duration-300 ease-out lg:translate-x-0 lg:static lg:z-auto flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary-light flex items-center justify-center shadow-sm shadow-primary/20">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)] leading-tight">FinTrade</h2>
              <p className="text-[10px] text-gray-400 font-medium leading-tight">
                {user?.role === 'admin' ? 'Admin Console' : 'Investor Portal'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-gray-400 hover:text-gray-600 transition-colors rounded-lg p-1 hover:bg-gray-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2.5 py-3 space-y-0.5 overflow-y-auto">
          {links.map((link, idx) => (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={onClose}
              style={{ animationDelay: `${idx * 0.03}s` }}
              className={({ isActive }) =>
                `sidebar-link animate-fade-in-left ${
                  isActive ? 'sidebar-link-active' : 'sidebar-link-inactive'
                }`
              }
            >
              <link.icon className="h-[18px] w-[18px] sidebar-link-icon shrink-0 transition-colors duration-200" />
              <span className="truncate">{link.label}</span>
              {/* Active indicator dot */}
              {({ isActive }: any) =>
                isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary animate-pulse-soft" />
                )
              }
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-2.5 py-3 border-t border-[var(--border-color)]">
          <button
            onClick={handleLogout}
            className="sidebar-link text-red-400 hover:bg-red-50 hover:text-red-500 w-full group"
          >
            <LogOut className="h-[18px] w-[18px] sidebar-link-icon shrink-0 transition-transform duration-200 group-hover:-translate-x-[2px]" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
