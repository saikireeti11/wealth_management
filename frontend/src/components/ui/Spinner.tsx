import { Loader2 } from 'lucide-react';

export default function Spinner({ size = 'md', text = 'Loading...' }: any) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-10 w-10',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 animate-fade-in">
      <div className="relative">
        <Loader2 className={`${sizeClasses[size] || sizeClasses.md} animate-spin text-primary`} />
        <div className="absolute inset-0 rounded-full animate-ping opacity-20 bg-primary" style={{ animationDuration: '1.5s' }} />
      </div>
      {text && <p className="text-sm text-gray-500  animate-pulse-soft">{text}</p>}
    </div>
  );
}
