import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";
import test from "node:test";

const run = promisify(execFile);
const cli = path.resolve("dist/cli.js");

for (const flag of ["width", "scale", "margin"]) {
  const invalid = ["-1", "NaN", "Infinity", "abc", ...(flag === "margin" ? [] : ["0"])];
  for (const value of invalid) {
    test(`cli rejects --${flag} ${value}`, async () => {
      await assert.rejects(
        run(process.execPath, [cli, "payload", "--svg", `--${flag}`, value]),
        (error) => error.code === 1 && error.stdout === "" &&
          error.stderr.includes(`--${flag} must be a ${flag === "margin" ? "non-negative" : "positive"} number.`),
      );
    });
  }
}

test("cli accepts a zero quiet-zone margin", async () => {
  const { stdout } = await run(process.execPath, [cli, "payload", "--svg", "--margin", "0"]);
  assert.match(stdout, /^<svg/u);
});

test("cli accepts positive dimensions", async () => {
  const { stdout } = await run(process.execPath, [cli, "payload", "--png-data-url", "--width", "100", "--scale", "2"]);
  assert.match(stdout, /^data:image\/png;base64,/u);
});
