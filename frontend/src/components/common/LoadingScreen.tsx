import { Loader2 } from 'lucide-react';

export default function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)]">
      <div className="text-center animate-fade-in">
        <div className="relative mx-auto mb-6" style={{ width: 48, height: 48 }}>
          <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin" />
          <div className="absolute inset-0 rounded-full animate-ping opacity-10 bg-primary" style={{ animationDuration: '1.5s' }} />
        </div>
        <p className="text-gray-500  text-sm animate-pulse-soft">Loading...</p>
      </div>
    </div>
  );
}
