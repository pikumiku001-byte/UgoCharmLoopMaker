import { useCallback, useRef, useState } from "react";
import VideoPreview from "./components/VideoPreview";
import ControlPanel from "./components/ControlPanel";
import LoadingOverlay from "./components/LoadingOverlay";
import {
  DEFAULT_SLIDER_VALUES,
  type SliderValues,
} from "./utils/filterMapping";
import { useFFmpeg } from "./hooks/useFFmpeg";

function App() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [sliderValues, setSliderValues] = useState<SliderValues>(
    DEFAULT_SLIDER_VALUES
  );

  const {
    isProcessing,
    progress,
    error: ffmpegError,
    step,
    totalSteps,
    statusMessage,
    processAndDownload,
  } = useFFmpeg();


  const handleSelectFileClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setVideoFile(file);
      setVideoUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(file);
      });
      // 新しい動画を読み込んだらスライダーはリセット
      setSliderValues(DEFAULT_SLIDER_VALUES);
    },
    []
  );

  const handleSliderChange = useCallback(
    (key: keyof SliderValues, value: number) => {
      setSliderValues((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleReset = useCallback(() => {
    setSliderValues(DEFAULT_SLIDER_VALUES);
  }, []);

  const handleSave = useCallback(async () => {
    if (!videoFile) return;
    await processAndDownload(videoFile, sliderValues, "looped_video.mp4");
  }, [videoFile, sliderValues, processAndDownload]);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        <header className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent inline-block">
            🎀 うごちゃんループメーカー 🎀
          </h1>
          {/* 👇 少しフォントサイズを整えてグラデーションに馴染む紫系にスタイリング */}
          <h3 className="text-sm font-bold text-purple-400 tracking-wider mt-1">
            UgoCharm loop maker
          </h3>
          <p className="text-sm text-gray-500 mt-2">
            動画を可愛くととのえて、なめらかループに変換しよう
          </p>
        </header>

        {ffmpegError && (
          <div className="max-w-2xl mx-auto mb-6 bg-red-50 border border-red-200 text-red-500 text-sm font-semibold rounded-2xl px-4 py-3 text-center">
            ⚠️ {ffmpegError}
          </div>
        )}

        <main className="flex flex-col md:flex-row gap-6 items-start">
          <div className="w-full md:w-2/3">
            <VideoPreview
              videoUrl={videoUrl}
              sliderValues={sliderValues}
              onSelectFile={handleSelectFileClick}
            />
          </div>
          <div className="w-full md:w-1/3">
            <ControlPanel
              sliderValues={sliderValues}
              onChange={handleSliderChange}
              onSelectFile={handleSelectFileClick}
              onSave={handleSave}
              hasVideo={!!videoFile}
              isProcessing={isProcessing}
              onReset={handleReset}
            />
          </div>
        </main>
      </div>

      {isProcessing && (
        <LoadingOverlay
          progress={progress}
          step={step}
          totalSteps={totalSteps}
          statusMessage={statusMessage}
        />
      )}

    </div>
  );
}

export default App;
