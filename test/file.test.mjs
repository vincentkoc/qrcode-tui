import assert from "node:assert/strict";
import { access, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { writePngFile, writeSvgFile } from "../dist/index.js";

for (const [format, write] of [["PNG", writePngFile], ["SVG", writeSvgFile]]) {
  for (const invalid of ["", " ", undefined, null, 42]) {
    test(`${format} rejects invalid path ${JSON.stringify(invalid)}`, async () => {
      await assert.rejects(write("payload", invalid), { message: `${format} output path must not be empty.` });
    });
  }
  for (const invalid of ["", undefined, null, 42]) {
    test(`${format} validates text before creating directories: ${JSON.stringify(invalid)}`, async () => {
      const dir = await mkdtemp(path.join(tmpdir(), "qrcode-invalid-"));
      try {
        const nested = path.join(dir, "must-not-exist");
        await assert.rejects(write(invalid, path.join(nested, "qr")));
        await assert.rejects(access(nested), { code: "ENOENT" });
      } finally {
        await rm(dir, { recursive: true, force: true });
      }
    });
  }
  test(`${format} writes its explicit format regardless of file extension`, async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "qrcode-format-"));
    try {
      const file = path.join(dir, "nested", "qr.data");
      assert.equal(await write("payload", file), file);
      const bytes = await readFile(file);
      if (format === "PNG") assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
      else assert.match(bytes.toString("utf8"), /<svg\s/u);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
}
