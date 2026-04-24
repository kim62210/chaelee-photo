export type SliderProps = {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
};

export function Slider({
  label,
  value,
  min = 0,
  max = 100,
  onChange,
}: SliderProps) {
  return (
    <label className="grid gap-2">
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}
