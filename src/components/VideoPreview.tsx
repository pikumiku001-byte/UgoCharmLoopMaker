import { useRef } from "react";
import type { SliderValues } from "../utils/filterMapping";
import { buildCssFilter } from "../utils/filterMapping";

interface VideoPreviewProps {
  videoUrl: string | null;
  sliderValues: SliderValues;
  onSelectFile: () => void;
}

export default function VideoPreview({
  videoUrl,
  sliderValues,
  onSelectFile,
}: VideoPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full min-h-[280px] md:min-h-[420px] bg-white/60 rounded-3xl shadow-inner p-4 border-2 border-dashed border-pink-200">
      {videoUrl ? (
        <video
          ref={videoRef}
          src={videoUrl}
          autoPlay
          muted
          loop
          playsInline
          className="max-w-full max-h-[60vh] md:max-h-[65vh] rounded-2xl shadow-lg object-contain bg-black/5"
          style={{ filter: buildCssFilter(sliderValues) }}
        />
      ) : (
        <button
          onClick={onSelectFile}
          className="flex flex-col items-center gap-3 px-8 py-10 rounded-3xl bg-gradient-to-br from-pink-100 to-purple-100 hover:from-pink-200 hover:to-purple-200 transition-colors text-pink-500 font-bold shadow-sm"
        >
          <span className="text-5xl">🎬</span>
          <span>動画をえらんでね</span>
          <span className="text-xs font-normal text-pink-400">
            クリックしてMP4を選択
          </span>
        </button>
      )}
    </div>
  );
}
