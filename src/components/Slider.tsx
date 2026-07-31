interface SliderProps {
  label: string;
  icon: string;
  value: number;
  onChange: (value: number) => void;
  colorClass: string; // 例: "accent-pink-400"
  min?: number;
  max?: number;
}

export default function Slider({
  label,
  icon,
  value,
  onChange,
  colorClass,
  min = -100,
  max = 100,
}: SliderProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1">
        <label className="flex items-center gap-1.5 text-sm font-bold text-gray-600">
          <span className="text-lg">{icon}</span>
          {label}
        </label>
        <span className="text-xs font-semibold text-gray-500 bg-white/70 px-2 py-0.5 rounded-full min-w-[3rem] text-center">
          {value > 0 ? `+${value}` : value}
        </span>
      </div>
      <input
        type="range"
        className={`pastel-slider ${colorClass}`}
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, currentColor 0%, currentColor ${
            ((value - min) / (max - min)) * 100
          }%, #f3f4f6 ${((value - min) / (max - min)) * 100}%, #f3f4f6 100%)`,
        }}
      />
    </div>
  );
}
