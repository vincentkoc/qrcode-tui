import QRCode from "qrcode";
import type { TerminalRenderOptions } from "./options.js";
import { normalizeText, toQrOptions } from "./shared.js";

export async function renderTerminal(
  text: string,
  options: TerminalRenderOptions = {},
): Promise<string> {
  return await QRCode.toString(normalizeText(text), {
    ...toQrOptions(options),
    small: options.small ?? true,
    type: "terminal",
  });
}

export async function renderUtf8(
  text: string,
  options: TerminalRenderOptions = {},
): Promise<string> {
  const qrOptions = toQrOptions(options);
  const { margin } = qrOptions;
  // qrcode packs two module rows per character and only accepts even margins.
  const odd = margin !== undefined && margin % 2 === 1;
  const output = await QRCode.toString(normalizeText(text), {
    ...qrOptions,
    margin: odd ? margin + 1 : margin,
    type: "utf8",
  });
  if (!odd) return output;

  // The last data row already has a blank lower half. Keep the rounded-up
  // top margin and remove one full blank row below and a column on each side.
  return output.split("\n").slice(0, -1).map((line) => line.slice(1, -1)).join("\n");
}

