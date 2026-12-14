import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";
import test from "node:test";
import { renderSvg } from "../dist/index.js";

const run = promisify(execFile);
const cli = path.resolve("dist/cli.js");

for (const text of ["-payload", "--help", "--out", "first --utf8 last"]) {
  test(`cli treats text after -- literally: ${text}`, async () => {
    const { stdout, stderr } = await run(process.execPath, [cli, "--svg", "--", ...text.split(" ")]);
    assert.equal(stdout.trimEnd(), (await renderSvg(text)).trimEnd());
    assert.equal(stderr, "");
  });
}

test("cli combines positional text before and after --", async () => {
  const { stdout } = await run(process.execPath, [cli, "--svg", "first", "--", "--last"]);
  assert.equal(stdout.trimEnd(), (await renderSvg("first --last")).trimEnd());
});
