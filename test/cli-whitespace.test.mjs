import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { renderSvg } from "../dist/index.js";

for (const [label, args, input, expected] of [
  ["positional", ["  qr \t"], undefined, "  qr \t"],
  ["literal", ["--", "--qr\n"], undefined, "--qr\n"],
  ["stdin without newline", [], "qr \t", "qr \t"],
  ["stdin CRLF", [], "qr \t\r\n", "qr \t"],
  ["stdin extra line", [], "qr\n\n", "qr\n"],
  ["stdin spaces", [], "   \n", "   "],
]) {
  test(`cli preserves significant whitespace: ${label}`, async () => {
    const result = execFileSync(process.execPath, ["dist/cli.js", "--svg", ...args], {
      input, encoding: "utf8",
    });
    assert.equal(result.trimEnd(), (await renderSvg(expected)).trimEnd());
  });
}
