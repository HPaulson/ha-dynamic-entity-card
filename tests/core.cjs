const { test } = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
require.extensions[".ts"] = (module, filename) => {
  const source = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
  }).outputText;
  module._compile(source, filename);
};
const { getValue, isEntityId } = require("../src/utils/entity-utils.ts");
const { checkCondition } = require("../src/core/conditions.ts");
const { TemplateRenderer } = require("../src/card/template-renderer.ts");

test("entity values preserve zero and distinguish URLs from IDs", () => {
  const hass = { states: { "sensor.test": { state: "on", attributes: { count: 0 } } } };
  assert.equal(getValue("sensor.test", "count", hass), "0");
  assert.equal(getValue("sensor.missing", "state", hass), undefined);
  assert.equal(getValue("/local/photo.jpg", "entity_picture", hass), "/local/photo.jpg");
  assert.equal(isEntityId("https://example.org/a.jpg"), false);
});

test("conditions evaluate zero-valued attributes", () => {
  const hass = { states: { "sensor.test": { attributes: { count: 0 } } } };
  assert.equal(checkCondition({ condition_entity: "sensor.test", condition_attribute: "count", condition_below: 1 }, hass), true);
});

test("templates stay live, deduplicate and dispose on replacement", async () => {
  const renderer = new TemplateRenderer();
  const handlers = [];
  let stopped = 0, changed = 0;
  const connection = { subscribeMessage: async handler => {
    handlers.push(handler);
    return () => stopped++;
  }};
  const config = { content_items: [{ template: "{{ x }}" }, { template: "{{ x }}" }] };
  renderer.start(config, connection, () => changed++);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(handlers.length, 1);
  handlers[0]({ result: "first" });
  handlers[0]({ result: "" });
  assert.equal(renderer.getCached("{{ x }}"), "");
  assert.equal(changed, 2);
  renderer.stop();
  handlers[0]({ result: "stale" });
  assert.equal(renderer.getCached("{{ x }}"), undefined);
  assert.equal(stopped, 1);
});

test("picture templates receive live artwork URLs", async () => {
  const renderer = new TemplateRenderer();
  let receive;
  renderer.start({ picture: { template: "{{ artwork }}" } }, {
    subscribeMessage: async handler => { receive = handler; return () => {}; }
  }, () => {});
  receive({ result: "/local/art/saint.webp" });
  assert.equal(renderer.getCached("{{ artwork }}"), "/local/art/saint.webp");
  receive({ result: "" });
  assert.equal(renderer.getCached("{{ artwork }}"), "");
  renderer.stop();
});

test("picture and border conditions use their own entity overrides", () => {
  const { getPictureSource, getBorderColor, getCardBackground } = require("../src/rendering/card-renderer.ts");
  const hass = { states: {
    "person.alex": { state: "home", attributes: {} },
    "sensor.mode": { state: "night", attributes: {} }
  }};
  const config = {
    entity: "person.alex",
    picture: {
      src: "/day.jpg",
      picture_conditions: [{ entity: "sensor.mode", equals: "night", src: "/night.jpg" }],
      border_color: "blue",
      border_color_conditions: [{ entity: "sensor.mode", equals: "night", color: "gold" }]
    },
    background_color: "white",
    background_color_conditions: [{ entity: "sensor.mode", equals: "night", color: "navy" }]
  };
  assert.equal(getPictureSource(config, hass), "/night.jpg");
  assert.equal(getBorderColor(config, hass), "gold");
  assert.equal(getCardBackground(config, hass), "navy");
});

test("responsive typography uses the selected entity and strict thresholds", () => {
  const { getConditionalFontSize, getConditionalAlign } = require("../src/core/formatting.ts");
  const hass = { states: { "sensor.level": { state: "31", attributes: {} } } };
  assert.equal(getConditionalFontSize(12, [{ entity: "sensor.level", above: 30, font_size: 20 }], undefined, hass), "20pt");
  assert.equal(getConditionalAlign("left", [{ entity: "sensor.level", above: 31, align: "right" }], undefined, hass), "left");
});

test("ticker sizing uses available width and pixel speed", () => {
  const { tickerMetrics } = require("../src/card/ticker-overflow.ts");
  assert.deepEqual(tickerMetrics(300, 200, 24, 60), { scrolling: true, duration: 5.4 });
  assert.deepEqual(tickerMetrics(200, 200, 24, 60), { scrolling: false, duration: 0 });
  assert.equal(tickerMetrics(300, 200, 24, 0).scrolling, false);
  assert.equal(tickerMetrics(300, 0, 24, 60).scrolling, false);
});
