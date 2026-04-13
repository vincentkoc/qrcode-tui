import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import test from "node:test";

const execFileAsync = promisify(execFile);
const cliPath = path.resolve("dist/cli.js");

test("cli prints terminal QR by default", async () => {
  const { stdout } = await execFileAsync(process.execPath, [cliPath, "openclaw"]);
  assert.match(stdout, /\u001b\[/u);
});

test("cli prints UTF-8 QR output", async () => {
  const { stdout } = await execFileAsync(process.execPath, [cliPath, "openclaw", "--utf8"]);
  assert.match(stdout, /[▀▄█]/u);
});

test("cli writes a PNG file with --out", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "qrcode-tui-cli-"));
  const filePath = path.join(dir, "pair.png");

  try {
    const { stdout } = await execFileAsync(process.execPath, [cliPath, "openclaw", "--out", filePath]);
    assert.equal(stdout.trim(), filePath);
    const buf = await readFile(filePath);
    assert.equal(buf.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  } finally {
    await rm(dir, { force: true, recursive: true });
  }
});

