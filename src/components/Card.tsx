import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  roomy?: boolean;
}

export function Card({ children, roomy = false }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm ${
        roomy ? 'sm:p-6' : 'sm:p-5'
      }`}
    >
      {children}
    </div>
  );
}
