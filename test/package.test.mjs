import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { promisify } from "node:util";
import test from "node:test";

const run = promisify(execFile);

test("published package includes every declared entry point and no source or tests", async () => {
  const manifest = JSON.parse(await readFile("package.json", "utf8"));
  const { stdout } = await run(process.platform === "win32" ? "npm.cmd" : "npm", ["pack", "--dry-run", "--json", "--ignore-scripts"]);
  const [pack] = JSON.parse(stdout);
  assert.equal(pack.name, manifest.name);
  assert.equal(pack.version, manifest.version);
  const files = new Set(pack.files.map((file) => file.path));
  for (const entry of [
    manifest.main, manifest.types, ...Object.values(manifest.bin),
    ...Object.values(manifest.exports["."]), "README.md", "LICENSE", "package.json",
  ]) {
    assert.ok(files.has(entry.replace(/^\.\//u, "")), `missing published entry: ${entry}`);
  }
  assert.ok([...files].some((file) => file.endsWith(".d.ts")));
  assert.ok([...files].every((file) => !/^(src|test|node_modules|\.github)\//u.test(file)));
  assert.match(await readFile(manifest.bin["qrcode-tui"], "utf8"), /^#!\/usr\/bin\/env node\n/u);
});
