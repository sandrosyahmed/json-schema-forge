import test from "node:test";
import assert from "node:assert/strict";
import { generateJsonSchema, generateTypeScript } from "../src/generator.mjs";

test("generateTypeScript produces nested interfaces", () => {
  const ts = generateTypeScript(
    { id: 1, name: "Sandro", tags: ["dev", "oss"], meta: { active: true } },
    "Profile",
  );
  assert.ok(ts.includes("export interface Profile"));
  assert.ok(ts.includes("tags: string[];"));
  assert.ok(ts.includes("export interface Meta"));
  assert.ok(ts.includes("active: boolean;"));
});

test("generateJsonSchema emits Draft 2020-12 schema", () => {
  const schema = generateJsonSchema({ count: 3, ratio: 0.5, ok: true }, "Metrics");
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
  assert.equal(schema.properties.count.type, "integer");
  assert.equal(schema.properties.ratio.type, "number");
  assert.equal(schema.properties.ok.type, "boolean");
});
