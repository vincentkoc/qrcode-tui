import type { QrRenderOptions } from "./options.js";

export function normalizeText(text: string): string {
  if (typeof text !== "string") {
    throw new TypeError("QR text must be a string.");
  }
  if (text.length === 0) {
    throw new Error("QR text must not be empty.");
  }
  return text;
}

export function toQrOptions(options: QrRenderOptions = {}) {
  return {
    color: {
      dark: options.darkColor ?? "#000000",
      light: options.lightColor ?? "#FFFFFFFF",
    },
    errorCorrectionLevel: options.errorCorrectionLevel,
    margin: options.margin,
    scale: options.scale,
    width: options.width,
  };
}

export function normalizeCliText(text: string): string {
  const normalized = normalizeText(text);
  return normalized.trimEnd();
}
