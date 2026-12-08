import type { ReportStatusKey } from "@/lib/api";

/**
 * Chart colors. Slots 1–3 of the validated categorical palette (passes lightness, chroma,
 * colour-blind and normal-vision separation on the white card surface). The brand's own muted
 * tones (taupe, champagne, noir) read as gray and fail colour-blind separation, so they stay on
 * text and chrome only. Aqua is below 3:1 contrast: every segment therefore also has a visible label.
 */
export const SERIES = {
  blue: "#2a78d6",
  orange: "#eb6834",
  aqua: "#1baf7a",
} as const;

/** Single-series bars (funnel, menus) and the response-rate meter. */
export const BAR = SERIES.blue;
/** Meter track: a lighter step of the same blue ramp. */
export const BAR_TRACK = "#cde2fb";

/** Color follows the status, never its rank — the same in the donut, legend and table. */
export const STATUS_COLOR: Record<ReportStatusKey, string> = {
  da: SERIES.blue,
  nu: SERIES.orange,
  fara_raspuns: SERIES.aqua,
};
