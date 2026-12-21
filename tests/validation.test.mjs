import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";

// Load the same TypeScript validators with a fixed hotel date.
const source = fs.readFileSync(new URL("../lib/validation.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, {
  exports: exportsObject,
  require: (name) => {
    if (name === "./api") return { today: () => "2026-12-21" };
    throw new Error("Unexpected dependency: " + name);
  },
  TextEncoder,
  process: { env: {} },
});
const { validName, validPhone, validEmail, validAmount, validStay } = exportsObject;

test("guest contact details", () => {
  assert.equal(validName("  Rahim Ali  "), true);
  assert.equal(validName("   "), false);
  assert.equal(validName("a".repeat(101)), false);
  assert.equal(validPhone("01712-345678"), true);
  assert.equal(validPhone("+880 1712-345678"), true);
  assert.equal(validPhone("01712abc345678"), false);
  assert.equal(validPhone("0171234"), false);
  assert.equal(validEmail("guest@example.com"), true);
  assert.equal(validEmail("guest@@example.com"), false);
});

test("stay dates and boundaries", () => {
  assert.equal(validStay("2026-12-21", "2026-12-22"), true);
  assert.equal(validStay("2026-12-20", "2026-12-22"), false);
  assert.equal(validStay("2026-12-21", "2026-12-21"), false);
  assert.equal(validStay("2026-12-21", "2027-01-20"), true);
  assert.equal(validStay("2026-12-21", "2027-01-21"), false);
  assert.equal(validStay("2026-02-30", "2026-03-02"), false);
});

test("whole amounts", () => {
  assert.equal(validAmount(100), true);
  assert.equal(validAmount(0), false);
  assert.equal(validAmount(0, true), true);
  assert.equal(validAmount(1.5), false);
  assert.equal(validAmount(Infinity), false);
});
