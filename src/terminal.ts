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
  return await QRCode.toString(normalizeText(text), {
    ...toQrOptions(options),
    type: "utf8",
  });
}

