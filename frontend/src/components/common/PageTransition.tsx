import { useState, useEffect } from 'react';

export default function PageTransition({ children, className = '' }: any) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Small delay to ensure DOM is ready
    const timer = setTimeout(() => setVisible(true), 10);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={`${className} ${visible ? 'animate-fade-in-up' : 'opacity-0'}`}
      style={{ animationDuration: '0.45s' }}
    >
      {children}
    </div>
  );
}
