import { fontRegistry } from '../../lib/fontRegistry';

export interface FontSelectorProps {
  onSelect: (family: string) => void;
}

export function FontSelector({ onSelect }: FontSelectorProps) {
  return (
    <label className="grid gap-2 font-semibold text-sm">
      폰트
      <select
        aria-label="폰트"
        className="min-h-11 rounded-2xl border border-pink-200 bg-white px-4"
        onChange={(event) => onSelect(event.currentTarget.value)}
      >
        {fontRegistry.map((font) => (
          <option
            key={font.family}
            value={font.family}
            style={{ fontFamily: font.family }}
          >
            {font.family} · {font.sample}
          </option>
        ))}
      </select>
      <span className="text-[var(--color-muted)] text-sm">채리 포토에디터</span>
    </label>
  );
}
