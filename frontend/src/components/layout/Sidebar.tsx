'use client';

import { BarChart3, Building2, ClipboardList, GitBranch, LogOut, ServerCog, ShieldCheck, TrendingUp, UserCog, Users } from 'lucide-react';
import { canViewAudit, isAdmin, isInvestor, isOperations, isSuperAdmin, Role, ROLES, hasRole } from '@/constants/roles';

type MenuItem = {
  id: string;
  label: string;
  icon: typeof BarChart3;
  show: (roles: Role[]) => boolean;
};

const menuItems: MenuItem[] = [
  { id: 'overview', label: 'Dashboard', icon: BarChart3, show: () => true },
  { id: 'users', label: 'Users', icon: UserCog, show: isAdmin },
  { id: 'roles', label: 'Roles', icon: ShieldCheck, show: isSuperAdmin },
  { id: 'investors', label: 'Investors', icon: Users, show: (roles) => isAdmin(roles) || hasRole(roles, [ROLES.RELATIONSHIP_MANAGER]) },
  { id: 'properties', label: 'Properties', icon: Building2, show: (roles) => isAdmin(roles) || hasRole(roles, [ROLES.RELATIONSHIP_MANAGER]) },
  { id: 'myPortfolio', label: 'My Portfolio', icon: BarChart3, show: isInvestor },
  { id: 'myProperties', label: 'My Properties', icon: Building2, show: isInvestor },
  { id: 'mapping', label: 'Identity Map', icon: GitBranch, show: isAdmin },
  { id: 'operations', label: 'Operations', icon: TrendingUp, show: isOperations },
  { id: 'audit', label: 'Audit Logs', icon: ShieldCheck, show: canViewAudit },
  { id: 'system', label: 'System Metrics', icon: ServerCog, show: isSuperAdmin }
];

type SidebarProps = {
  active: string;
  onChange: (value: string) => void;
  roles: Role[];
  onLogout: () => void;
};

export function Sidebar({ active, onChange, roles, onLogout }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sideBrand">
        Unified Wealth
        <br />
        Intelligence
      </div>

      <nav className="sideNav">
        {menuItems
          .filter((item) => item.show(roles))
          .map(({ id, label, icon: Icon }) => (
            <button key={id} className={active === id ? 'active' : ''} onClick={() => onChange(id)}>
              <Icon size={18} />
              {label}
            </button>
          ))}

        <button onClick={onLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </nav>

      <div className="rolePill">
        <ClipboardList size={16} />
        Active roles
        <br />
        <strong>{roles.join(', ') || 'None'}</strong>
      </div>
    </aside>
  );
}
