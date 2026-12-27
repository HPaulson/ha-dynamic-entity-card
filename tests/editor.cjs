const { test } = require("node:test");
const assert = require("node:assert/strict");
const { flatten } = require("./helpers.js");
const { readEditorValue, setEditorValue, sourceMode, changeSource, parseEditorNumber, moveEditorItem } = require("../src/editor/config-utils.ts");
const Module = require("node:module"), load = Module._load;
global.customElements = { get: () => undefined, define: () => {} };
global.CustomEvent = class { constructor(type, options) { this.type = type; Object.assign(this, options); } };
Module._load = function(request, ...args) {
  if (request === "lit") return {
    LitElement: class { dispatchEvent(event) { this.lastEvent = event; } },
    html: (strings, ...values) => ({ strings: [...strings], values }),
    css: (strings, ...values) => ({ strings: [...strings], values })
  };
  if (request === "lit/decorators.js") return { property: () => () => {} };
  return load.call(this, request, ...args);
};
const { DynamicEntityCardEditor } = require("../src/dynamic-entity-card-editor.ts");

test("nested editor changes preserve unknown fields, original data and legacy picture sources", () => {
  const original = { picture: "person.alex", content_items: [{ text: "A", text_color_conditions: [{ color: "red" }] }],
    ticker: { text: "Status", condition_template: "{{ true }}" }, extra: { retained: true } };
  assert.equal(readEditorValue(original, ["picture", "entity"]), "person.alex");
  const picture = setEditorValue(original, ["picture", "size"], 80);
  assert.deepEqual(picture.picture, { entity: "person.alex", size: 80 });
  const changed = setEditorValue(picture, ["content_items", 0, "text"], "B");
  assert.equal(original.content_items[0].text, "A");
  assert.deepEqual(changed.content_items[0].text_color_conditions, [{ color: "red" }]);
  assert.deepEqual(changed.extra, { retained: true });
  assert.equal(readEditorValue({ picture: "/local/art.svg" }, ["picture", "src"]), "/local/art.svg");
  assert.deepEqual(setEditorValue(changed, ["content_items", 0], undefined).content_items, []);
});

test("source changes, numbers and row movement preserve unrelated settings", () => {
  const row = { text: "Old", attribute: "unit", bold: true, visibility: [{ condition: "user", users: ["a"] }] };
  const next = changeSource(row, "entity", "sensor.level");
  assert.equal(sourceMode(next), "entity");
  assert.equal(next.text, undefined);
  assert.equal(next.bold, true);
  assert.deepEqual(next.visibility, row.visibility);
  assert.equal(sourceMode(changeSource(next, "template")), "template");
  assert.equal(parseEditorNumber("0"), 0);
  assert.equal(parseEditorNumber("1.5rem"), "1.5rem");
  assert.equal(parseEditorNumber("{{ 12 }}"), "{{ 12 }}");
  assert.equal(parseEditorNumber(""), undefined);
  assert.deepEqual(moveEditorItem(["a", "b", "c"], 1, 1), ["a", "c", "b"]);
  assert.deepEqual(moveEditorItem(["a"], 0, -1), ["a"]);
});

test("editor renders the main sections and emits complete config-changed events", () => {
  const editor = new DynamicEntityCardEditor();
  editor.setConfig({ entity: "sun.sun", picture: "/local/a.svg", content_items: [{ text: "A" }],
    ticker: { text: "Status" }, tap_action: { action: "more-info" }, custom_field: "keep" });
  const rendered = flatten(editor.render());
  for (const label of ["Card summary", "Picture", "Summary rows", "Default row style", "Status ribbon", "Tap action", "Add row", "Visibility"]) {
    assert.ok(rendered.includes(label), label);
  }
  editor.updateConfigValue(["content_items", 0, "text"], "Updated");
  assert.equal(editor.lastEvent.type, "config-changed");
  assert.equal(editor.lastEvent.detail.config.content_items[0].text, "Updated");
  assert.equal(editor.lastEvent.detail.config.custom_field, "keep");
  assert.equal(editor.lastEvent.bubbles, true);
});

test("template controls preserve Jinja and JSON controls reject invalid data", () => {
  const editor = new DynamicEntityCardEditor();
  editor.setConfig({ content_items: [{ text: "A", bold: "{{ true }}" }] });
  function handlers(node) {
    if (!node || typeof node !== "object") return [];
    return [...(node.values ?? []).flatMap(value => typeof value === "function" ? [value] : handlers(value))];
  }
  const boolean = editor.input(["content_items", 0, "bold"], "Bold", "boolean");
  handlers(boolean)[0]({ target: { value: "{{ false }}" } });
  assert.equal(editor.lastEvent.detail.config.content_items[0].bold, "{{ false }}");
  let error = "";
  const json = editor.input(["tap_action", "data"], "Data", "json");
  handlers(json)[0]({ target: { value: "[]", setCustomValidity: text => { error = text; }, reportValidity: () => {} } });
  assert.ok(error);
  handlers(json)[0]({ target: { value: '{"brightness": 100}', setCustomValidity: () => {} } });
  assert.deepEqual(editor.lastEvent.detail.config.tap_action.data, { brightness: 100 });
});
