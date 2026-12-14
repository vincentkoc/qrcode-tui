import assert from "node:assert/strict";
import test from "node:test";
import {
  renderPngBase64, renderPngDataUrl, renderSvg, renderTerminal, renderUtf8,
} from "../dist/index.js";

const renderers = { renderPngBase64, renderPngDataUrl, renderSvg, renderTerminal, renderUtf8 };

for (const [name, render] of Object.entries(renderers)) {
  for (const invalid of ["", undefined, null, 42, {}]) {
    test(`${name} rejects invalid text ${JSON.stringify(invalid)}`, async () => {
      await assert.rejects(render(invalid), {
        name: typeof invalid === "string" ? "Error" : "TypeError",
        message: typeof invalid === "string" ? "QR text must not be empty." : "QR text must be a string.",
      });
    });
  }
  test(`${name} supports Unicode and leaves options unchanged`, async () => {
    const options = Object.freeze({ errorCorrectionLevel: "H", margin: 2, width: 240, scale: 3 });
    const output = await render("WhatsApp 🦊 配对", options);
    assert.equal(typeof output, "string");
    assert.ok(output.length > 0);
  });
}

test("PNG base64 and data URL encode identical bytes", async () => {
  const text = "pairing-payload";
  assert.equal(await renderPngDataUrl(text), `data:image/png;base64,${await renderPngBase64(text)}`);
});

test("SVG honors width, colors and preserves significant whitespace", async () => {
  const options = { width: 240, margin: 2, darkColor: "#112233", lightColor: "#ffffff" };
  const output = await renderSvg(" payload ", options);
  assert.match(output, /width="240" height="240"/u);
  assert.match(output, /#112233/u);
  assert.notEqual(output, await renderSvg("payload", options));
});
