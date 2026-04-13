import { mkdir } from "node:fs/promises";
import path from "node:path";
import QRCode from "qrcode";
import type { QrRenderOptions } from "./options.js";
import { normalizeText, toQrOptions } from "./shared.js";

export async function renderSvg(
  text: string,
  options: QrRenderOptions = {},
): Promise<string> {
  return await QRCode.toString(normalizeText(text), {
    ...toQrOptions(options),
    type: "svg",
  });
}

export async function writeSvgFile(
  text: string,
  filePath: string,
  options: QrRenderOptions = {},
): Promise<string> {
  if (typeof filePath !== "string" || filePath.trim().length === 0) {
    throw new Error("SVG output path must not be empty.");
  }
  await mkdir(path.dirname(filePath), { recursive: true });
  await QRCode.toFile(filePath, normalizeText(text), {
    ...toQrOptions(options),
    type: "svg",
  });
  return filePath;
}

