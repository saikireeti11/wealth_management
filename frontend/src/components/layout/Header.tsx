import { useState, useRef, useEffect } from 'react';
import { Menu, Bell, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

// Deterministically generate a gradient pair from a string
function getAvatarGradient(name: string) {
  const gradients = [
    ['#6366f1', '#8b5cf6'],
    ['#3b82f6', '#06b6d4'],
    ['#10b981', '#34d399'],
    ['#f59e0b', '#f97316'],
    ['#ef4444', '#ec4899'],
    ['#8b5cf6', '#d946ef'],
    ['#06b6d4', '#14b8a6'],
    ['#f97316', '#eab308'],
    ['#ec4899', '#f43f5e'],
    ['#14b8a6', '#10b981'],
    ['#64748b', '#475569'],
    ['#e11d48', '#db2777'],
  ];

  const str = (name || 'U').toLowerCase();
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % gradients.length;
  return gradients[index];
}

export default function Header({ title, onMenuClick }: any) {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [gradientStart, gradientEnd] = getAvatarGradient(user?.first_name || user?.email);
  const avatarStyle = {
    background: `linear-gradient(135deg, ${gradientStart}, ${gradientEnd})`,
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-[var(--bg-card)]/80 backdrop-blur-xl border-b border-[var(--border-color)] shadow-sm shadow-black/[0.02]">
      <div className="flex items-center justify-between px-4 lg:px-6 h-16">
        {/* Left */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden text-gray-500 hover:text-gray-700 transition-all duration-200 hover:scale-105 rounded-lg p-1.5 hover:bg-gray-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden sm:flex items-center gap-2.5">
            <div className="h-1.5 w-1.5 rounded-full bg-success animate-pulse-soft" />
            <h1 className="text-base font-semibold text-[var(--text-primary)]">{title}</h1>
          </div>
          <h1 className="sm:hidden text-base font-semibold text-[var(--text-primary)]">{title}</h1>
        </div>

        {/* Right */}
        <div className="flex items-center gap-1.5">
          {/* Notification */}
          <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-all duration-200 rounded-lg hover:bg-gray-100 hover:scale-105">
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-danger animate-pulse-soft ring-2 ring-[var(--bg-card)]" />
          </button>

          {/* Divider */}
          <div className="h-6 w-px bg-[var(--border-color)] mx-1" />

          {/* User avatar with dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2.5 py-1.5 pl-2 pr-3 rounded-lg hover:bg-gray-100 transition-all duration-200 group"
            >
              <div
                className="h-8 w-8 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-110 ring-2 ring-white shadow-sm"
                style={avatarStyle}
              >
                <span className="text-sm font-semibold text-white">
                  {user?.first_name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-[var(--text-primary)] leading-tight">
                  {user?.first_name || 'User'}
                </p>
                <p className="text-[11px] text-gray-400 capitalize leading-tight">{user?.role || ''}</p>
              </div>
              <ChevronDown
                className={`hidden md:block h-3.5 w-3.5 text-gray-400 transition-transform duration-200 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Dropdown menu */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl shadow-xl shadow-black/5 py-1.5 animate-scale-in origin-top-right">
                {/* User info (mobile) */}
                <div className="px-4 py-2.5 border-b border-[var(--border-color)] md:hidden">
                  <div className="flex items-center gap-3">
                    <div
                      className="h-9 w-9 rounded-full flex items-center justify-center shrink-0 shadow-sm"
                      style={avatarStyle}
                    >
                      <span className="text-sm font-semibold text-white">
                        {user?.first_name?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        {user?.first_name || 'User'} {user?.last_name || ''}
                      </p>
                      <p className="text-xs text-gray-400 capitalize">{user?.role || ''}</p>
                    </div>
                  </div>
                </div>

                {/* Email info */}
                <div className="px-4 py-2 border-b border-[var(--border-color)]">
                  <p className="text-xs text-gray-400">Signed in as</p>
                  <p className="text-sm text-[var(--text-primary)] font-medium truncate">
                    {user?.email || '—'}
                  </p>
                </div>

                {/* Logout */}
                <button
                  onClick={() => {
                    logout();
                    setDropdownOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors duration-150 mt-1"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
