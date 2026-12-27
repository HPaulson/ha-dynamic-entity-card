const fs = require("node:fs");
const ts = require("typescript");
const Module = require("node:module");
require.extensions[".ts"] = (module, filename) => {
  const source = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, experimentalDecorators: true }
  }).outputText;
  module._compile(source, filename);
};
// Capture Lit bindings without requiring a browser or a DOM.
const load = Module._load;
Module._load = function(request, ...args) {
  if (request === "lit") return { html: (strings, ...values) => ({ strings: [...strings], values }) };
  return load.call(this, request, ...args);
};
function flatten(result) {
  if (result == null) return "";
  if (Array.isArray(result)) return result.map(flatten).join("");
  if (result.strings) return result.strings.map((part, i) => part + flatten(result.values[i])).join("");
  if (typeof result === "object") return JSON.stringify(result);
  return String(result);
}
module.exports = { flatten };
