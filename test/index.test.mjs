import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import {
  renderPngBase64,
  renderPngDataUrl,
  renderSvg,
  renderTerminal,
  renderUtf8,
  writePngFile,
  writeSvgFile,
} from "../dist/index.js";

test("renderTerminal returns ANSI output", async () => {
  const output = await renderTerminal("openclaw");
  assert.match(output, /\u001b\[/u);
});

test("renderUtf8 returns block output", async () => {
  const output = await renderUtf8("openclaw");
  assert.match(output, /[▀▄█]/u);
});

test("renderSvg returns an svg document", async () => {
  const output = await renderSvg("openclaw");
  assert.match(output, /^<svg/u);
  assert.match(output, /<path/u);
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

test("writeSvgFile writes an svg to disk and creates parent dirs", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "qrcode-tui-"));
  const filePath = path.join(dir, "nested", "qr.svg");

  try {
    const writtenPath = await writeSvgFile("openclaw", filePath);
    assert.equal(writtenPath, filePath);
    const text = await readFile(filePath, "utf8");
    assert.match(text, /<svg/u);
  } finally {
    await rm(dir, { force: true, recursive: true });
  }
});
