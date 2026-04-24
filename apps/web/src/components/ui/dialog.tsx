import type { ReactNode } from 'react';

export type DialogProps = {
  open: boolean;
  title: string;
  children: ReactNode;
};

export function Dialog({ open, title, children }: DialogProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      aria-modal="true"
      role="dialog"
      aria-label={title}
      className="rounded-2xl bg-white p-6 shadow-xl"
    >
      <h2 className="font-bold text-xl">{title}</h2>
      {children}
    </div>
  );
}
