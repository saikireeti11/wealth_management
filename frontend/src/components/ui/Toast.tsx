import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';
import { useEffect } from 'react';

const variants = {
  success: { icon: CheckCircle, bg: 'bg-emerald-50 ', text: 'text-emerald-800 ', border: 'border-emerald-200 ' },
  error: { icon: XCircle, bg: 'bg-red-50 ', text: 'text-red-800 ', border: 'border-red-200 ' },
  warning: { icon: AlertCircle, bg: 'bg-yellow-50 ', text: 'text-yellow-800 ', border: 'border-yellow-200 ' },
  info: { icon: Info, bg: 'bg-blue-50 ', text: 'text-blue-800 ', border: 'border-blue-200 ' },
};

export default function Toast({ message, type = 'info', onClose, duration = 4000 }: any) {
  const variant = variants[type] || variants.info;
  const Icon = variant.icon;

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  return (
    <div className={`fixed top-4 right-4 z-[100] flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg ${variant.bg} ${variant.text} ${variant.border} animate-slide-in-right max-w-sm`}>
      <Icon className="h-5 w-5 flex-shrink-0 animate-fade-in" />
      <p className="text-sm font-medium flex-1">{message}</p>
      <button onClick={onClose} className="text-gray-400 hover:text-gray-600   transition-all duration-200 hover:rotate-90">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
