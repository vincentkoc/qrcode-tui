import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { renderUtf8 } from "../dist/index.js";

for (const margin of [1, 2, 3, 5]) {
  for (const inverted of [false, true]) {
    test(`UTF-8 margin ${margin}, inverted=${inverted}`, async () => {
      const colors = inverted ? { darkColor: "#ffffff", lightColor: "#000000" } : {};
      const core = (await renderUtf8("qr", { ...colors, margin: 0 })).replace(/\n$/u, "").split("\n");
      const blank = inverted ? "█" : " ";
      const side = blank.repeat(margin);
      const row = blank.repeat(21 + 2 * margin);
      const output = await renderUtf8("qr", Object.freeze({ ...colors, margin }));
      assert.deepEqual(output.split("\n"), [
        ...Array(Math.ceil(margin / 2)).fill(row),
        ...core.map((line) => side + line + side),
        ...Array(Math.floor(margin / 2)).fill(row),
      ]);
    });
  }
}

test("cli supports a one-module UTF-8 margin", async () => {
  const output = execFileSync(process.execPath, ["dist/cli.js", "qr", "--utf8", "--margin", "1"], {
    encoding: "utf8",
  });
  assert.equal(output, `${await renderUtf8("qr", { margin: 1 })}\n`);
});
