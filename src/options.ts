export type ErrorCorrectionLevel = "L" | "M" | "Q" | "H";

export type QrRenderOptions = {
  darkColor?: string;
  errorCorrectionLevel?: ErrorCorrectionLevel;
  lightColor?: string;
  margin?: number;
  scale?: number;
  width?: number;
};

export type TerminalRenderOptions = QrRenderOptions & {
  small?: boolean;
};

export type OutputType = "png-base64" | "png-data-url" | "svg" | "terminal" | "utf8";

export function validateRenderOptions(options: QrRenderOptions, source: "cli" | "api"): void {
  const level = options.errorCorrectionLevel;
  if (level !== undefined && !["L", "M", "Q", "H"].includes(level)) {
    const name = source === "cli" ? "--error-correction" : "errorCorrectionLevel";
    throw new RangeError(`Unsupported ${name} '${level}'.`);
  }
  for (const key of ["width", "scale", "margin"] as const) {
    const value = options[key];
    if (value === undefined) continue;
    const name = source === "cli" ? `--${key}` : key;
    if (!Number.isFinite(value) || value < 0 || (key !== "margin" && value === 0)) {
      throw new RangeError(`${name} must be a ${key === "margin" ? "non-negative" : "positive"} number.`);
    }
    if (key === "margin" && !Number.isSafeInteger(value)) {
      throw new RangeError(`${name} must be a whole number of modules.`);
    }
  }
}
