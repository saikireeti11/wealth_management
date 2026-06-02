import { AlertTriangle, RefreshCw } from 'lucide-react';

import { Component } from 'react';

export function ErrorBoundaryFallback({ error, resetError }: any) {
  return (
    <div className="min-h-[400px] flex items-center justify-center p-8">
      <div className="text-center max-w-md animate-scale-in">
        <div className="rounded-full bg-red-100  p-4 w-fit mx-auto mb-4 animate-float">
          <AlertTriangle className="h-8 w-8 text-red-500" />
        </div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">Something went wrong</h2>
        <p className="text-sm text-gray-500  mb-6">
          {error?.message || 'An unexpected error occurred. Please try again.'}
        </p>
        <button onClick={resetError} className="btn-primary inline-flex items-center gap-2 group">
          <RefreshCw className="h-4 w-4 transition-transform duration-300 group-hover:rotate-180" />
          Try Again
        </button>
      </div>
    </div>
  );
}


interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <ErrorBoundaryFallback
          error={this.state.error}
          resetError={this.handleReset}
        />
      );
    }
    return this.props.children;
  }
}
