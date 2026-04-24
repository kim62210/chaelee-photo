import type { ReactNode } from 'react';

export type ToggleProps = {
  pressed: boolean;
  children: ReactNode;
  onPressedChange: (pressed: boolean) => void;
};

export function Toggle({ pressed, children, onPressedChange }: ToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onPressedChange(!pressed)}
    >
      {children}
    </button>
  );
}
