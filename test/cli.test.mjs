import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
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

test("cli supports stdin input", async () => {
  const child = spawn(process.execPath, [cliPath, "--utf8"], {
    stdio: ["pipe", "pipe", "pipe"],
  });
  child.stdin.end("openclaw\n");

  const stdout = await new Promise((resolve, reject) => {
    let out = "";
    child.stdout.on("data", (chunk) => {
      out += chunk.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`cli exited with ${code}`));
        return;
      }
      resolve(out);
    });
  });

  assert.match(String(stdout), /[▀▄█]/u);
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

test("cli writes an SVG file when requested", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "qrcode-tui-cli-"));
  const filePath = path.join(dir, "pair.svg");

  try {
    const { stdout } = await execFileAsync(process.execPath, [cliPath, "openclaw", "--out", filePath]);
    assert.equal(stdout.trim(), filePath);
    const svg = await readFile(filePath, "utf8");
    assert.match(svg, /<svg/u);
  } finally {
    await rm(dir, { force: true, recursive: true });
  }
});

test("cli rejects invalid types", async () => {
  await assert.rejects(
    execFileAsync(process.execPath, [cliPath, "openclaw", "--type", "wat"]),
    /Unsupported --type 'wat'\./u,
  );
});

for (const flag of ["--type", "--out", "--width", "--scale", "--margin", "--error-correction"]) {
  for (const suffix of [[], ["--utf8"], [""]]) {
    test(`cli rejects missing value for ${flag} (${JSON.stringify(suffix)})`, async () => {
      await assert.rejects(
        execFileAsync(process.execPath, [cliPath, "openclaw", flag, ...suffix]),
        (error) => error.code === 1 && error.stdout === "" &&
          error.stderr.trim() === `Missing value for ${flag}.`,
      );
    });
  }
}
