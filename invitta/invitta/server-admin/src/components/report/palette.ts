import type { ReportStatusKey } from "@/lib/api";

/**
 * Chart colors. Slots 1–3 of the validated categorical palette (passes lightness, chroma,
 * colour-blind and normal-vision separation on the white card surface). The brand's own muted
 * tones (taupe, champagne, noir) read as gray and fail colour-blind separation, so they stay on
 * text and chrome only. Aqua is below 3:1 contrast: every segment therefore also has a visible label.
 */
export const SERIES = {
  dark: "#3b3a33",
  warm: "#c4683f",
  grey: "#a8a39b",
} as const;

/** Single-series bars (funnel, menus) and the response-rate meter. */
export const BAR = SERIES.dark;
/** Meter track: a lighter step of the same blue ramp. */
export const BAR_TRACK = "#e6e1d8";

/** Color follows the status, never its rank — the same in the donut, legend and table. */
export const STATUS_COLOR: Record<ReportStatusKey, string> = {
  da: SERIES.dark,
  nu: SERIES.grey,
  fara_raspuns: SERIES.warm,
};

/** One set of words for a guest's status, the same in filters, table and chart. */
export const STATUS_LABEL: Record<ReportStatusKey, string> = { da: "Confirmat", nu: "Refuzat", fara_raspuns: "Fără răspuns" };
