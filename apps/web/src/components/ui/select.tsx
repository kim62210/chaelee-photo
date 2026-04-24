import type { ReactNode } from 'react';

export type SelectProps = {
  label: string;
  value: string;
  children: ReactNode;
  onChange: (value: string) => void;
};

export function Select({ label, value, children, onChange }: SelectProps) {
  return (
    <label className="grid gap-2">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
    </label>
  );
}
