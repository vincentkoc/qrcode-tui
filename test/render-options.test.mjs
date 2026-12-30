import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { access, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import {
  renderPngBase64, renderPngDataUrl, renderSvg, renderTerminal, renderUtf8, writePngFile, writeSvgFile,
} from "../dist/index.js";

for (const render of [renderPngBase64, renderPngDataUrl, renderSvg, renderTerminal, renderUtf8]) {
  test(`${render.name} rejects invalid render options`, async () => {
    for (const [key, value] of [
      ["width", 0], ["width", "120"], ["scale", 0], ["scale", NaN], ["width", Infinity],
      ["margin", -1], ["margin", 1.5], ["errorCorrectionLevel", "X"],
    ]) {
      await assert.rejects(render("qr", { [key]: value }), {
        name: "RangeError", message: new RegExp(key),
      });
    }
  });
}

test("file writers reject invalid options before creating directories", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "qr-options-"));
  try {
    const nested = path.join(dir, "nested");
    for (const write of [writePngFile, writeSvgFile]) {
      await assert.rejects(write("qr", path.join(nested, "qr"), { width: 0 }), RangeError);
      await assert.rejects(access(nested), { code: "ENOENT" });
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("cli diagnoses fractional margins before rendering", () => {
  assert.throws(() => execFileSync(process.execPath, ["dist/cli.js", "qr", "--margin", "1.5"], {
    stdio: "pipe",
  }), /--margin must be a whole number of modules/);
});
