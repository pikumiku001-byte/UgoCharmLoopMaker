import Slider from "./Slider";
import type { SliderValues } from "../utils/filterMapping";

interface ControlPanelProps {
  sliderValues: SliderValues;
  onChange: (key: keyof SliderValues, value: number) => void;
  onSelectFile: () => void;
  onSave: () => void;
  hasVideo: boolean;
  isProcessing: boolean;
  onReset: () => void;
}

export default function ControlPanel({
  sliderValues,
  onChange,
  onSelectFile,
  onSave,
  hasVideo,
  isProcessing,
  onReset,
}: ControlPanelProps) {
  return (
    <div className="flex flex-col gap-5 bg-white/70 backdrop-blur-sm rounded-3xl shadow-md p-6 border border-white">
      <div>
        <h2 className="text-lg font-extrabold text-purple-400 mb-1 flex items-center gap-2">
          <span>🎨</span>画質をととのえる
        </h2>
        <p className="text-xs text-gray-400">スライダーで好みの雰囲気に調整してね</p>
      </div>

      <div className="flex flex-col gap-4">
        <Slider
          label="彩度"
          icon="🌈"
          value={sliderValues.saturation}
          onChange={(v) => onChange("saturation", v)}
          colorClass="text-pink-400"
        />
        <Slider
          label="コントラスト"
          icon="🌗"
          value={sliderValues.contrast}
          onChange={(v) => onChange("contrast", v)}
          colorClass="text-purple-400"
        />
        <Slider
          label="明るさ"
          icon="☀️"
          value={sliderValues.brightness}
          onChange={(v) => onChange("brightness", v)}
          colorClass="text-blue-400"
        />
      </div>

      <button
        onClick={onReset}
        className="text-xs text-gray-400 underline self-start hover:text-gray-600"
      >
        設定をリセット
      </button>

      <div className="flex flex-col gap-3 mt-2">
        <button
          onClick={onSelectFile}
          className="w-full py-3 rounded-2xl bg-emerald-100 hover:bg-emerald-200 text-emerald-600 font-bold shadow-sm transition-colors"
        >
          📁 動画をえらぶ
        </button>
        <button
          onClick={onSave}
          disabled={!hasVideo || isProcessing}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-pink-300 to-purple-300 hover:from-pink-400 hover:to-purple-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold shadow-md transition-all"
        >
          ✨ ループにして保存
        </button>
      </div>
    </div>
  );
}
