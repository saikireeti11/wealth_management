import { useAuth } from '../../hooks/useAuth';
import { User, Mail, Phone, CreditCard, Shield, Calendar } from 'lucide-react';
import { formatDate } from '../../utils/helpers';

export default function Profile() {
  const { user } = useAuth();

  const details = [
    { label: 'First Name', value: user?.first_name || 'N/A', icon: User },
    { label: 'Last Name', value: user?.last_name || 'N/A', icon: User },
    { label: 'Email', value: user?.email || 'N/A', icon: Mail },
    { label: 'Role', value: user?.role || 'N/A', icon: Shield },
    { label: 'PAN', value: user?.pan || 'N/A', icon: CreditCard },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Profile</h2>
        <p className="text-sm text-gray-500  mt-1">Your account information</p>
      </div>

      <div className="card">
        <div className="flex items-center gap-4 pb-6 border-b border-[var(--border-color)] mb-6">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              {user?.first_name} {user?.last_name}
            </h3>
            <p className="text-sm text-gray-500  capitalize">{user?.role}</p>
          </div>
        </div>

        <div className="space-y-4">
          {details.map((detail, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-gray-100  flex items-center justify-center">
                <detail.icon className="h-4 w-4 text-gray-500 " />
              </div>
              <div>
                <p className="text-xs text-gray-500 ">{detail.label}</p>
                <p className="text-sm font-medium text-[var(--text-primary)]">{detail.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
