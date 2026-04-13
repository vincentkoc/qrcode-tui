#!/usr/bin/env node

import { renderPngBase64, renderPngDataUrl, renderTerminal, renderUtf8, writePngFile } from "./index.js";

type CliOptions = {
  outputPath?: string;
  pngBase64?: boolean;
  pngDataUrl?: boolean;
  small?: boolean;
  utf8?: boolean;
};

function printHelp(): void {
  process.stdout.write(
    [
      "qrcode-tui <text> [options]",
      "",
      "Options:",
      "  --utf8         Render UTF-8 block output instead of ANSI terminal output",
      "  --png-base64   Print PNG base64 payload",
      "  --png-data-url Print PNG data URL",
      "  --out <path>   Write PNG file to disk",
      "  --no-small     Disable compact terminal output",
      "  -h, --help     Show help",
      "",
    ].join("\n"),
  );
}

function parseArgs(argv: string[]): { options: CliOptions; text?: string } {
  const options: CliOptions = { small: true };
  const textParts: string[] = [];

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "-h" || arg === "--help") {
      printHelp();
      process.exit(0);
    }
    if (arg === "--utf8") {
      options.utf8 = true;
      continue;
    }
    if (arg === "--png-base64") {
      options.pngBase64 = true;
      continue;
    }
    if (arg === "--png-data-url") {
      options.pngDataUrl = true;
      continue;
    }
    if (arg === "--no-small") {
      options.small = false;
      continue;
    }
    if (arg === "--out") {
      options.outputPath = argv[index + 1];
      index += 1;
      continue;
    }
    textParts.push(arg);
  }

  return {
    options,
    text: textParts.length > 0 ? textParts.join(" ") : undefined,
  };
}

async function main(): Promise<void> {
  const { options, text } = parseArgs(process.argv.slice(2));
  if (!text) {
    printHelp();
    process.exitCode = 1;
    return;
  }

  if (options.outputPath) {
    const filePath = await writePngFile(text, options.outputPath);
    process.stdout.write(`${filePath}\n`);
    return;
  }

  let output: string;
  if (options.pngBase64) {
    output = await renderPngBase64(text);
  } else if (options.pngDataUrl) {
    output = await renderPngDataUrl(text);
  } else if (options.utf8) {
    output = await renderUtf8(text);
  } else {
    output = await renderTerminal(text, { small: options.small });
  }

  process.stdout.write(output.endsWith("\n") ? output : `${output}\n`);
}

await main();

