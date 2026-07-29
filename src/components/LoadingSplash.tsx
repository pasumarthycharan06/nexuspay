import React, { useEffect, useState } from 'react';

export const LoadingSplash: React.FC = () => {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setHidden(true), 900);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      id="splash-screen"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-brand text-brand-foreground"
      style={{
        opacity: hidden ? 0 : 1,
        pointerEvents: hidden ? 'none' : 'auto',
        transition: 'opacity 600ms ease',
      }}
    >
      <div className="flex items-center gap-3">
        <span
          className="grid h-10 w-10 place-items-center rounded-lg bg-highlight text-highlight-foreground font-bold text-lg"
          style={{ animation: 'zpulse 1.2s ease-in-out infinite' }}
        >
          Z
        </span>
        <span className="text-xl font-semibold tracking-tight">NexusPay</span>
      </div>
    </div>
  );
};
