import { useCallback, useRef, useState } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import type { SliderValues } from "../utils/filterMapping";
import { buildEqFilterString } from "../utils/filterMapping";

// FFmpeg core (シングルスレッド版) を配布しているCDN (unpkg)
const FFMPEG_CORE_BASE_URL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm";

// ピンポンループ（Boomerang）: 順再生 + 逆再生 のペアを何セット繰り返すか。
// 将来UIから変更できるように定数として切り出しておく。
export const PINGPONG_REPEAT_COUNT = 1; // 順再生+逆再生セットの繰り返し回数

const INPUT_FILE_NAME = "input.mp4";
const FORWARD_FILE_NAME = "forward.mp4";
const BACKWARD_FILE_NAME = "backward.mp4";
const CONCAT_LIST_FILE_NAME = "list.txt";
const OUTPUT_FILE_NAME = "output.mp4";

interface UseFFmpegResult {
  isLoaded: boolean;
  isProcessing: boolean;
  progress: number; // 0 ~ 100
  error: string | null;
  step: number; // 現在の処理ステップ (1 ~ totalSteps)
  totalSteps: number; // 全体のステップ数（固定値: 2）
  statusMessage: string; // 現在の処理内容を表す文言
  processAndDownload: (
    file: File,
    sliderValues: SliderValues,
    outputFileName?: string
  ) => Promise<void>;
}

const TOTAL_STEPS = 2;

/** 指定ミリ秒だけ待機する（UIの再描画を確実に挟むためのユーティリティ） */
const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));


export function useFFmpeg(): UseFFmpegResult {
  const ffmpegRef = useRef<FFmpeg | null>(null);
  const loadingPromiseRef = useRef<Promise<FFmpeg> | null>(null);

  const [isLoaded, setIsLoaded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [totalSteps] = useState(TOTAL_STEPS);
  const [statusMessage, setStatusMessage] = useState(
    "色味とフィルターを調整中…"
  );


  /** FFmpegインスタンスを取得（未ロードなら初回のみロードを実行するシングルトン） */
  const getFFmpeg = useCallback(async (): Promise<FFmpeg> => {
    if (ffmpegRef.current && isLoaded) {
      return ffmpegRef.current;
    }

    if (loadingPromiseRef.current) {
      return loadingPromiseRef.current;
    }

    const loadPromise = (async () => {
      const ffmpeg = new FFmpeg();

      ffmpeg.on("progress", ({ progress: p }) => {
        // pは0~1の範囲で返るが、まれに範囲外の値が来ることがあるためクランプ
        const percent = Math.max(0, Math.min(100, p * 100));
        setProgress(percent);
      });

      const coreURL = await toBlobURL(
        `${FFMPEG_CORE_BASE_URL}/ffmpeg-core.js`,
        "text/javascript"
      );
      const wasmURL = await toBlobURL(
        `${FFMPEG_CORE_BASE_URL}/ffmpeg-core.wasm`,
        "application/wasm"
      );

      await ffmpeg.load({ coreURL, wasmURL });

      ffmpegRef.current = ffmpeg;
      setIsLoaded(true);
      return ffmpeg;
    })();

    loadingPromiseRef.current = loadPromise;

    try {
      return await loadPromise;
    } finally {
      loadingPromiseRef.current = null;
    }
  }, [isLoaded]);

  /** 仮想ファイルシステム上の中間ファイルをまとめて削除する（存在しなくてもエラーにしない） */
  const cleanupFiles = useCallback(async (ffmpeg: FFmpeg) => {
    const names = [
      INPUT_FILE_NAME,
      FORWARD_FILE_NAME,
      BACKWARD_FILE_NAME,
      CONCAT_LIST_FILE_NAME,
      OUTPUT_FILE_NAME,
    ];
    for (const name of names) {
      try {
        await ffmpeg.deleteFile(name);
      } catch {
        // ファイルが存在しない場合などは無視する
      }
    }
  }, []);

  const processAndDownload = useCallback(
    async (
      file: File,
      sliderValues: SliderValues,
      outputFileName = "looped_video.mp4"
    ) => {
      setError(null);
      setIsProcessing(true);
      setProgress(0);
      setStep(1);
      setStatusMessage("色味とフィルターを調整中…");

      let ffmpeg: FFmpeg | null = null;

      try {
        ffmpeg = await getFFmpeg();

        // Step 2-1: 入力ファイルを仮想ファイルシステムに書き込む
        await ffmpeg.writeFile(INPUT_FILE_NAME, await fetchFile(file));

        // Step 2-2: スライダー値をeqフィルタ文字列に変換
        const eqFilter = buildEqFilterString(sliderValues);

        // 【Step 1/2】色味・フィルター調整フェーズ
        setProgress(0);
        setStep(1);
        setStatusMessage("色味とフィルターを調整中…");

        // Step 2-3: 画質調整を適用した「順再生」動画を生成（音声は付けない: -an）
        await ffmpeg.exec([
          "-i",
          INPUT_FILE_NAME,
          "-vf",
          eqFilter,
          "-an",
          FORWARD_FILE_NAME,
        ]);

        // 【Step 2/2】反転（逆再生）アニメ生成フェーズ
        // 100%から0%にリセットされたタイミングで Step 2/2 に切り替える
        setProgress(0);
        setStep(2);
        setStatusMessage("反転（逆再生）アニメを生成中…");

        // UI描画を確定させるための僅かな待機
        await wait(100);

        // Step 2-4: 順再生動画を元に「逆再生」動画を生成（reverseフィルタ、音声なし）
        await ffmpeg.exec([
          "-i",
          FORWARD_FILE_NAME,
          "-vf",
          "reverse",
          "-an",
          BACKWARD_FILE_NAME,
        ]);

        // 【仕上げ】ループ結合・ファイル出力
        // Step 2-5: concat demuxer用のリストファイルを作成（順再生+逆再生を1セットとして指定回数分結合）
        const listLines: string[] = [];
        for (let i = 0; i < PINGPONG_REPEAT_COUNT; i++) {
          listLines.push(`file '${FORWARD_FILE_NAME}'`);
          listLines.push(`file '${BACKWARD_FILE_NAME}'`);
        }
        const listContent = listLines.join("\n");
        await ffmpeg.writeFile(
          CONCAT_LIST_FILE_NAME,
          new TextEncoder().encode(listContent)
        );

        setStatusMessage("なめらかループ動画に仕上げ中…");
        setProgress(99);

        await ffmpeg.exec([
          "-f",
          "concat",
          "-safe",
          "0",
          "-i",
          CONCAT_LIST_FILE_NAME,
          "-c",
          "copy",
          OUTPUT_FILE_NAME,
        ]);

        setProgress(100);
        await wait(300);




        // Step 2-6: 出力ファイルを読み込み、ダウンロードさせる
        const data = await ffmpeg.readFile(OUTPUT_FILE_NAME);
        const bytes =
          typeof data === "string"
            ? new TextEncoder().encode(data)
            : new Uint8Array(data);
        // ArrayBufferとして新規コピーを作成し、SharedArrayBuffer由来の型不一致を回避する
        const copiedBytes = bytes.slice();
        const blob = new Blob([copiedBytes], { type: "video/mp4" });
        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = outputFileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);

        setProgress(100);
      } catch (e) {
        console.error(e);
        setError(
          e instanceof Error ? e.message : "動画の処理中にエラーが発生しました"
        );
      } finally {
        if (ffmpeg) {
          await cleanupFiles(ffmpeg);
        }
        setIsProcessing(false);
      }
    },
    [getFFmpeg, cleanupFiles]
  );

  return {
    isLoaded,
    isProcessing,
    progress,
    error,
    step,
    totalSteps,
    statusMessage,
    processAndDownload,
  };
}


