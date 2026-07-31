interface LoadingOverlayProps {
  progress: number; // 0 ~ 100
  message?: string;
}

export default function LoadingOverlay({
  progress,
  message = "がんばって変換中...",
}: LoadingOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4 bg-white rounded-3xl shadow-2xl px-10 py-8 max-w-xs w-full mx-4">
        <div className="flex gap-2">
          <span className="loading-dot w-4 h-4 rounded-full bg-pink-300" style={{ animationDelay: "0s" }} />
          <span className="loading-dot w-4 h-4 rounded-full bg-purple-300" style={{ animationDelay: "0.2s" }} />
          <span className="loading-dot w-4 h-4 rounded-full bg-blue-300" style={{ animationDelay: "0.4s" }} />
        </div>
        <p className="text-sm font-bold text-gray-600">{message}</p>
        <div className="w-full h-3 rounded-full bg-gray-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-pink-300 via-purple-300 to-blue-300 transition-all duration-200"
            style={{ width: `${Math.max(4, Math.min(100, progress))}%` }}
          />
        </div>
        <p className="text-xs text-gray-400">{Math.round(progress)}%</p>
      </div>
    </div>
  );
}
