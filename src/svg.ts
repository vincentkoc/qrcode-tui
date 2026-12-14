import QRCode from "qrcode";
import { writeQrFile } from "./file.js";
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
  return await writeQrFile(text, filePath, "svg", options);
}
