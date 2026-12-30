import { mkdir } from "node:fs/promises";
import path from "node:path";
import QRCode from "qrcode";
import type { QrRenderOptions } from "./options.js";
import { normalizeText, toQrOptions } from "./shared.js";

export async function writeQrFile(
  text: string,
  filePath: string,
  type: "png" | "svg",
  options: QrRenderOptions,
): Promise<string> {
  if (typeof filePath !== "string" || filePath.trim().length === 0) {
    throw new Error(`${type.toUpperCase()} output path must not be empty.`);
  }
  const normalizedText = normalizeText(text);
  const qrOptions = toQrOptions(options);
  await mkdir(path.dirname(filePath), { recursive: true });
  await QRCode.toFile(filePath, normalizedText, { ...qrOptions, type });
  return filePath;
}
