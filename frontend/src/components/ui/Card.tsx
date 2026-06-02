export default function Card({ children, className = '', hover = true, onClick }: any) {
  return (
    <div
      className={`rounded-xl border bg-[var(--bg-card)] border-[var(--border-color)] p-5 transition-all duration-200 ${
        hover ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5' : ''
      } ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick() : undefined}
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      {children}
    </div>
  );
}

export function StatsCard({ icon: Icon, label, value, subtext, color = 'primary', trend, onClick }: any) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/10 text-primary',
    success: 'bg-emerald-100 text-emerald-600',
    warning: 'bg-yellow-100 text-yellow-600',
    danger: 'bg-red-100 text-red-600',
    info: 'bg-blue-100 text-blue-600',
  };

  return (
    <Card onClick={onClick}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">{label}</p>
          <p className="text-2xl font-bold text-[var(--text-primary)] transition-all duration-300 truncate">
            {value}
          </p>
          {subtext && (
            <p className="text-[11px] text-gray-400 mt-1.5">{subtext}</p>
          )}
          {trend !== undefined && (
            <p className={`text-xs mt-1 font-medium ${trend >= 0 ? 'text-success' : 'text-danger'}`}>
              {trend >= 0 ? '+' : ''}{trend}% from last month
            </p>
          )}
        </div>
        {Icon && (
          <div
            className={`rounded-xl p-3 transition-all duration-300 group-hover:scale-110 shrink-0 ${
              colorClasses[color] || colorClasses.primary
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </Card>
  );
}
