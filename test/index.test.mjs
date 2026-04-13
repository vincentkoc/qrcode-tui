import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import {
  renderPngBase64,
  renderPngDataUrl,
  renderTerminal,
  renderUtf8,
  writePngFile,
} from "../dist/index.js";

test("renderTerminal returns ANSI output", async () => {
  const output = await renderTerminal("openclaw");
  assert.match(output, /\u001b\[/u);
});

test("renderUtf8 returns block output", async () => {
  const output = await renderUtf8("openclaw");
  assert.match(output, /[▀▄█]/u);
});

test("renderPngDataUrl returns a PNG data URL", async () => {
  const dataUrl = await renderPngDataUrl("openclaw");
  assert.match(dataUrl, /^data:image\/png;base64,/u);
});

test("renderPngBase64 decodes to a PNG signature", async () => {
  const base64 = await renderPngBase64("openclaw");
  const buf = Buffer.from(base64, "base64");
  assert.equal(buf.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
});

test("writePngFile writes a PNG to disk", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "qrcode-tui-"));
  const filePath = path.join(dir, "qr.png");

  try {
    const writtenPath = await writePngFile("openclaw", filePath);
    assert.equal(writtenPath, filePath);
    const buf = await readFile(filePath);
    assert.equal(buf.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  } finally {
    await rm(dir, { force: true, recursive: true });
  }
});

