/**
 * スライダー値 (-100 ~ 100) をFFmpegの `eq` フィルタ用パラメータへマッピングするユーティリティ。
 *
 * eqフィルタの各パラメータの推奨レンジ (ffmpeg公式ドキュメント参考):
 *  - brightness: -1.0 ~ 1.0 (デフォルト 0)
 *  - contrast:   -2.0 ~ 2.0 (デフォルト 1)
 *  - saturation:  0.0 ~ 3.0 (デフォルト 1)
 */

export interface SliderValues {
  /** -100 ~ 100 */
  brightness: number;
  /** -100 ~ 100 */
  contrast: number;
  /** -100 ~ 100 */
  saturation: number;
}

export interface EqParams {
  brightness: number;
  contrast: number;
  saturation: number;
}

/** -100~100 の値を [min, max] の範囲に線形マッピングする */
function mapRange(value: number, min: number, max: number): number {
  const clamped = Math.max(-100, Math.min(100, value));
  const ratio = (clamped + 100) / 200; // 0 ~ 1
  return min + ratio * (max - min);
}

/**
 * CSSの `filter` プロパティ用の値を生成する（リアルタイムプレビュー用）。
 * brightness/contrast/saturateはCSSでは倍率(1が基準、0~2程度)で指定する。
 */
export function buildCssFilter(values: SliderValues): string {
  const brightness = 1 + values.brightness / 100; // 0 ~ 2
  const contrast = 1 + values.contrast / 100; // 0 ~ 2
  const saturate = 1 + values.saturation / 100; // 0 ~ 2

  return `brightness(${brightness}) contrast(${contrast}) saturate(${saturate})`;
}

/**
 * FFmpegの `eq` フィルタ文字列用のパラメータへ変換する。
 */
export function mapToEqParams(values: SliderValues): EqParams {
  return {
    brightness: mapRange(values.brightness, -1, 1),
    contrast: mapRange(values.contrast, 0, 2),
    saturation: mapRange(values.saturation, 0, 2),
  };
}

/** eqフィルタ文字列を生成する（例: "eq=brightness=0.1:contrast=1.2:saturation=1.5"） */
export function buildEqFilterString(values: SliderValues): string {
  const { brightness, contrast, saturation } = mapToEqParams(values);
  return `eq=brightness=${brightness.toFixed(3)}:contrast=${contrast.toFixed(
    3
  )}:saturation=${saturation.toFixed(3)}`;
}

export const DEFAULT_SLIDER_VALUES: SliderValues = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
};
