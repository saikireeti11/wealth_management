import { CheckCircle, XCircle, TrendingUp, TrendingDown } from 'lucide-react';

export default function StatusBadge({ status, type = 'status' }: any) {
  if (type === 'transaction') {
    const isBuy = status === 'BUY';
    return (
      <span className={`status-badge ${isBuy ? 'status-buy' : 'status-sell'}`}>
        {isBuy ? (
          <TrendingUp className="h-3 w-3 mr-1" />
        ) : (
          <TrendingDown className="h-3 w-3 mr-1" />
        )}
        {isBuy ? 'BUY' : 'SELL'}
      </span>
    );
  }

  const isActive = status === true || status === 'active' || status === 'ACTIVE';
  return (
    <span className={`status-badge ${isActive ? 'status-active' : 'status-inactive'} transition-all duration-200`}>
      {isActive ? (
        <CheckCircle className={`h-3 w-3 mr-1 ${isActive ? 'animate-pulse-soft' : ''}`} style={isActive ? { animationDuration: '3s' } : undefined} />
      ) : (
        <XCircle className="h-3 w-3 mr-1" />
      )}
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
}
