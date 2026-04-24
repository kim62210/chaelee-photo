import type { ReactNode } from 'react';

export type TabsProps = {
  children: ReactNode;
};

export function Tabs({ children }: TabsProps) {
  return <div className="grid gap-4">{children}</div>;
}

export type TabButtonProps = {
  active: boolean;
  children: ReactNode;
  onClick: () => void;
};

export function TabButton({ active, children, onClick }: TabButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className="rounded-full px-4 py-2"
      onClick={onClick}
    >
      {children}
    </button>
  );
}
