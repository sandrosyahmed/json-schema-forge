function capitalize(str) {
  return str
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase())
    .replace(/^[a-z]/, (c) => c.toUpperCase()) || "Root";
}

export function generateTypeScript(value, rootName = "Root") {
  const interfaces = [];

  function inferType(val, name) {
    if (val === null) return "null";
    if (Array.isArray(val)) {
      if (val.length === 0) return "unknown[]";
      const itemTypes = [...new Set(val.map((item) => inferType(item, `${name}Item`)))];
      return itemTypes.length === 1 ? `${itemTypes[0]}[]` : `(${itemTypes.join(" | ")})[]`;
    }
    if (typeof val === "object") {
      const ifaceName = capitalize(name);
      const lines = Object.entries(val).map(([k, v]) => {
        const safeKey = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
        return `  ${safeKey}: ${inferType(v, k)};`;
      });
      interfaces.push(`export interface ${ifaceName} {\n${lines.join("\n")}\n}`);
      return ifaceName;
    }
    return typeof val;
  }

  const rootType = inferType(value, rootName);
  if (interfaces.length === 0) {
    return `export type ${capitalize(rootName)} = ${rootType};`;
  }
  return interfaces.reverse().join("\n\n");
}

export function generateJsonSchema(value, title = "Root") {
  function build(val) {
    if (val === null) return { type: "null" };
    if (Array.isArray(val)) {
      return {
        type: "array",
        items: val.length > 0 ? build(val[0]) : {},
      };
    }
    if (typeof val === "object") {
      const properties = {};
      const required = [];
      for (const [k, v] of Object.entries(val)) {
        properties[k] = build(v);
        if (v !== null && v !== undefined) required.push(k);
      }
      return {
        type: "object",
        properties,
        required,
        additionalProperties: false,
      };
    }
    if (typeof val === "number") {
      return { type: Number.isInteger(val) ? "integer" : "number" };
    }
    return { type: typeof val };
  }

  return {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    title,
    ...build(value),
  };
}
