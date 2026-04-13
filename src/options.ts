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

