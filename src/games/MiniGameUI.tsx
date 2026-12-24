import type { ReactNode } from 'react';

export function MiniGameFrame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto flex max-w-xl flex-col items-center gap-5 py-4 ${className}`}>{children}</div>;
}

export function MiniGameStatus({ children }: { children: ReactNode }) {
  return <p className="min-h-6 text-center text-sm font-semibold text-slate-300">{children}</p>;
}

export function MiniGameError({ error }: { error: string }) {
  return error ? <p role="alert" className="text-center text-sm text-rose-300">{error}</p> : null;
}
