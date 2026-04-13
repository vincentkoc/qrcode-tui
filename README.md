# @vincentkoc/qrcode-tui

modern QR rendering helpers for Node.js CLIs and setup flows.

this package exists for the boring but important case where `qrcode-terminal`
is stale, brittle, or just not worth trusting anymore.

it uses the maintained `qrcode` encoder underneath and exposes a small API for:

- terminal QR rendering
- UTF-8 QR rendering
- PNG data URLs
- base64 PNG payloads
- writing PNG files for headless or SSH flows

## install

```bash
npm install @vincentkoc/qrcode-tui
```

## usage

```ts
import {
  renderPngBase64,
  renderTerminal,
  renderUtf8,
  writePngFile,
} from "@vincentkoc/qrcode-tui";

const terminalQr = await renderTerminal("openclaw://pair?code=123", { small: true });
process.stdout.write(terminalQr);

const utf8Qr = await renderUtf8("openclaw://pair?code=123");
process.stdout.write(utf8Qr);

const pngBase64 = await renderPngBase64("openclaw://pair?code=123");
await writePngFile("openclaw://pair?code=123", "./pair.png");
```

## cli

```bash
npx @vincentkoc/qrcode-tui "https://openclaw.ai"
npx @vincentkoc/qrcode-tui "https://openclaw.ai" --utf8
npx @vincentkoc/qrcode-tui "https://openclaw.ai" --png-base64
npx @vincentkoc/qrcode-tui "https://openclaw.ai" --out pair.png
```

## api

### `renderTerminal(text, options?)`

returns an ANSI terminal QR string.

### `renderUtf8(text, options?)`

returns a UTF-8 block-character QR string.

### `renderPngDataUrl(text, options?)`

returns a `data:image/png;base64,...` URL.

### `renderPngBase64(text, options?)`

returns the base64 PNG payload without the data URL prefix.

### `writePngFile(text, filePath, options?)`

writes a PNG file to disk and returns the file path.

## why not fork `qrcode-terminal`?

because the QR math is not the hard part here. the hard part is owning as
little stale code as possible.

this package keeps the surface small and lets a maintained encoder do the real
work.

## license

MIT

