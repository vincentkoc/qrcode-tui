#!/usr/bin/env node

import { stdin as input } from "node:process";
import {
  renderPngBase64,
  renderPngDataUrl,
  renderSvg,
  renderTerminal,
  renderUtf8,
  writePngFile,
  writeSvgFile,
} from "./index.js";
import type { OutputType } from "./options.js";
import { normalizeCliText } from "./shared.js";

type CliOptions = {
  errorCorrectionLevel?: "L" | "M" | "Q" | "H";
  margin?: number;
  outputPath?: string;
  small?: boolean;
  scale?: number;
  type?: OutputType;
  width?: number;
};

function printHelp(): void {
  process.stdout.write(
    [
      "qrcode-tui <text> [options]",
      "",
      "Options:",
      "  --type <type>  terminal | utf8 | png-base64 | png-data-url | svg",
      "  --out <path>   Write PNG or SVG to disk (extension or --type decides)",
      "  --width <n>    Set output width",
      "  --scale <n>    Set PNG scale",
      "  --margin <n>   Set quiet-zone margin",
      "  --error-correction <L|M|Q|H>  Set error correction level",
      "  --utf8         Shortcut for --type utf8",
      "  --svg          Shortcut for --type svg",
      "  --png-base64   Shortcut for --type png-base64",
      "  --png-data-url Shortcut for --type png-data-url",
      "  --no-small     Disable compact terminal output for terminal mode",
      "  -h, --help     Show help",
      "",
      "Use -- before text that starts with a dash.",
      "You can also pipe text in on stdin.",
      "",
    ].join("\n"),
  );
}

function requireValue(argv: string[], index: number): string {
  const value = argv[index + 1];
  if (value === undefined || value === "" || value.startsWith("--") || value === "-h") {
    throw new Error(`Missing value for ${argv[index]}.`);
  }
  return value;
}

function parseArgs(argv: string[]): { options: CliOptions; text?: string } {
  const options: CliOptions = { small: true };
  const textParts: string[] = [];

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--") {
      textParts.push(...argv.slice(index + 1));
      break;
    }
    if (arg === "-h" || arg === "--help") {
      printHelp();
      process.exit(0);
    }
    if (arg === "--type") {
      options.type = requireValue(argv, index) as OutputType;
      index += 1;
      continue;
    }
    if (arg === "--utf8") {
      options.type = "utf8";
      continue;
    }
    if (arg === "--svg") {
      options.type = "svg";
      continue;
    }
    if (arg === "--png-base64") {
      options.type = "png-base64";
      continue;
    }
    if (arg === "--png-data-url") {
      options.type = "png-data-url";
      continue;
    }
    if (arg === "--no-small") {
      options.small = false;
      continue;
    }
    if (arg === "--out") {
      options.outputPath = requireValue(argv, index);
      index += 1;
      continue;
    }
    if (arg === "--width") {
      options.width = Number(requireValue(argv, index));
      index += 1;
      continue;
    }
    if (arg === "--scale") {
      options.scale = Number(requireValue(argv, index));
      index += 1;
      continue;
    }
    if (arg === "--margin") {
      options.margin = Number(requireValue(argv, index));
      index += 1;
      continue;
    }
    if (arg === "--error-correction") {
      options.errorCorrectionLevel = requireValue(argv, index) as "L" | "M" | "Q" | "H";
      index += 1;
      continue;
    }
    if (arg.startsWith("-")) {
      throw new Error(`Unknown argument: ${arg}`);
    }
    textParts.push(arg);
  }

  return {
    options,
    text: textParts.length > 0 ? textParts.join(" ") : undefined,
  };
}

async function readStdinIfPresent(): Promise<string | undefined> {
  if (input.isTTY) {
    return undefined;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of input) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  if (chunks.length === 0) {
    return undefined;
  }
  const text = Buffer.concat(chunks).toString("utf8").trimEnd();
  return text.length > 0 ? text : undefined;
}

function inferFileOutputType(params: { outputPath: string; type?: OutputType }): "png-file" | "svg-file" {
  if (params.type === "svg") {
    return "svg-file";
  }
  if (params.outputPath.toLowerCase().endsWith(".svg")) {
    return "svg-file";
  }
  return "png-file";
}

function validateOptions(options: CliOptions): void {
  if (
    options.type &&
    !["png-base64", "png-data-url", "svg", "terminal", "utf8"].includes(options.type)
  ) {
    throw new Error(`Unsupported --type '${options.type}'.`);
  }
  if (
    options.errorCorrectionLevel &&
    !["L", "M", "Q", "H"].includes(options.errorCorrectionLevel)
  ) {
    throw new Error(`Unsupported --error-correction '${options.errorCorrectionLevel}'.`);
  }
  for (const [label, value] of [
    ["width", options.width],
    ["scale", options.scale],
    ["margin", options.margin],
  ] as const) {
    const allowZero = label === "margin";
    if (value !== undefined && (!Number.isFinite(value) || value < 0 || (!allowZero && value === 0))) {
      throw new Error(`--${label} must be a ${label === "margin" ? "non-negative" : "positive"} number.`);
    }
  }
}

async function main(): Promise<void> {
  const { options, text: textFromArgs } = parseArgs(process.argv.slice(2));
  validateOptions(options);

  const stdinText = textFromArgs === undefined ? await readStdinIfPresent() : undefined;
  const text = textFromArgs ?? stdinText;
  if (!text) {
    printHelp();
    process.exitCode = 1;
    return;
  }
  const normalizedText = normalizeCliText(text);
  const sharedOptions = {
    errorCorrectionLevel: options.errorCorrectionLevel,
    margin: options.margin,
    scale: options.scale,
    width: options.width,
  };

  if (options.outputPath) {
    const outputType = inferFileOutputType({
      outputPath: options.outputPath,
      type: options.type,
    });
    const filePath =
      outputType === "svg-file"
        ? await writeSvgFile(normalizedText, options.outputPath, sharedOptions)
        : await writePngFile(normalizedText, options.outputPath, sharedOptions);
    process.stdout.write(`${filePath}\n`);
    return;
  }

  let output: string;
  switch (options.type ?? "terminal") {
    case "png-base64":
      output = await renderPngBase64(normalizedText, sharedOptions);
      break;
    case "png-data-url":
      output = await renderPngDataUrl(normalizedText, sharedOptions);
      break;
    case "svg":
      output = await renderSvg(normalizedText, sharedOptions);
      break;
    case "utf8":
      output = await renderUtf8(normalizedText, sharedOptions);
      break;
    case "terminal":
      output = await renderTerminal(normalizedText, { ...sharedOptions, small: options.small });
      break;
  }

  process.stdout.write(output.endsWith("\n") ? output : `${output}\n`);
}

await main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
