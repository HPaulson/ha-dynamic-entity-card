const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { flatten } = require("./helpers.js");
const { checkCondition } = require("../src/core/conditions.ts");
const { checkConditionMatch } = require("../src/utils/condition-utils.ts");
const { TemplateRenderer } = require("../src/card/template-renderer.ts");
const { renderContentItems } = require("../src/card/content-section.ts");
const { renderPictureSection } = require("../src/card/picture-section.ts");
const { renderTickerSection } = require("../src/card/ticker-section.ts");
const { getCardBackground, getPictureSource, getBorderColor, getPictureBackground, shouldShowBorder } = require("../src/rendering/card-renderer.ts");
const { executeCardAction } = require("../src/card/card-action.ts");
const { formatValue } = require("../src/utils/formatting-utils.ts");
const hass = { user: { id: "owner" }, states: {
  "sensor.level": { state: "42.4", attributes: { count: 0, friendly_name: "Level", entity_picture: "/level.png" } },
  "switch.test": { state: "on", attributes: { friendly_name: "Test" } }
}};
const templates = { getCached: value => ({ "{{ yes }}": "true", "{{ no }}": "false", "{{ image }}": "/template.png", "{{ icon }}": "mdi:car", "{{ text }}": "Live" })[value] };
const match = { entity: "sensor.level", above: 40 };
const visibility = [{ condition: "numeric_state", entity: "sensor.level", above: 40 },
  { condition: "or", conditions: [
    { condition: "state", entity: "switch.test", state: "off" },
    { condition: "and", conditions: [{ condition: "state", entity: "switch.test", state: ["on"] },
      { condition: "template", value_template: "{{ yes }}" }] }
  ] }, { condition: "not", conditions: [{ condition: "template", value_template: "{{ no }}" }] },
  { condition: "user", users: ["owner"] }];

test("reference stays in sync with every declared field", () => {
  execFileSync(process.execPath, ["scripts/generate-yaml-reference.cjs", "--check"]);
});
test("HA visibility supports nested logic, attributes, users and templates", () => {
  assert.equal(checkCondition({ visibility }, hass, templates), true);
  assert.equal(checkCondition({ visibility: [{ condition: "numeric_state", entity: "sensor.level", attribute: "count", below: 1 }] }, hass), true);
  assert.equal(checkCondition({ visibility: [{ condition: "state", entity: "switch.test", state_not: "on" }] }, hass), false);
  assert.equal(checkCondition({ visibility: [{ condition: "state", entity: "missing", state: "on" }] }, hass), false);
  assert.equal(checkCondition({ visibility: [{ condition: "unknown" }] }, hass), false);
  assert.equal(checkCondition({ visibility: [{ condition: "user", users: ["other"] }] }, hass), false);
  assert.equal(checkCondition({ visibility: [{ condition: "template", value_template: "{{ no }}" }] }, hass, templates), false);
});
test("legacy visibility, bounds and template precedence", () => {
  const legacy = { condition_entity: "sensor.level", condition_attribute: "count", condition_above: -1,
    condition_below: 1, condition_state: ["0"], condition_not_state: "1" };
  assert.equal(checkCondition(legacy, hass), true);
  assert.equal(checkCondition({ ...legacy, condition_above: 0 }, hass), false);
  assert.equal(checkCondition({ ...legacy, condition_not_state: "0" }, hass), false);
  assert.equal(checkCondition({ ...legacy, condition_entity: "missing", condition_template: "{{ yes }}" }, hass, templates), true);
  assert.equal(checkCondition({ ...legacy, visibility: [{ condition: "template", value_template: "{{ no }}" }] }, hass, templates), false);
});
test("style comparisons are strict and preserve zero, strings and bounds", () => {
  assert.equal(checkConditionMatch({ equals: "ON" }, "on"), true);
  assert.equal(checkConditionMatch({ equals: 0, below: 1 }, "0"), true);
  assert.equal(checkConditionMatch({ equals: 0, above: 0 }, "0"), false);
  assert.equal(checkConditionMatch({ equals: "12abc" }, "12xyz"), false);
  assert.equal(checkConditionMatch({ above: 0 }, "unknown"), false);
  assert.equal(checkConditionMatch({}, null), false);
});
test("content defaults and all conditional typography and colors render", () => {
  const config = { entity: "sensor.level", default: { entity: "sensor.level", align: "left",
    bold: false, italic: false, font_family: "Georgia", font_size: 10, text_color: "black",
    background_color: "white", icon_color: "gray",
    align_conditions: [{ ...match, align: "right" }], bold_conditions: [{ ...match, bold: true }],
    italic_conditions: [{ ...match, italic: true }], font_size_conditions: [{ ...match, font_size: 22 }],
    text_color_conditions: [{ ...match, color: "gold" }], background_color_conditions: [{ ...match, color: "navy" }],
    icon_color_conditions: [{ ...match, color: "lime" }] },
    content_items: [{ template: "{{ text }}", icon: { template: "{{ icon }}" }, visibility },
      { text: "hidden", visibility: [{ condition: "template", value_template: "{{ no }}" }] }] };
  const result = flatten(renderContentItems({ config, hass, templates }));
  for (const expected of ["align-right", "bold", "italic", "Georgia", "22pt", "gold", "navy", "lime", "mdi:car", "Live"]) assert.ok(result.includes(expected), expected);
  assert.ok(!result.includes("hidden"));
});
test("content value formats, icon aliases, state icons and explicit overrides", () => {
  assert.equal(formatValue("very_high", undefined, true), "Very High");
  assert.equal(formatValue("42", "percentage"), "42%");
  assert.equal(formatValue("23", "temperature"), "23°");
  assert.equal(formatValue("42.4", "number"), "42");
  const config = { default: { entity: "sensor.level", text_color: "red" }, content_items: [
    { attribute: "count", type: "number", icon: { name: "switch.test", icon_color: "blue" }, text_color: "green" },
    { text: "static", icon: { value: "mdi:car", icon_color_conditions: [{ ...match, color: "pink" }] } }
  ] };
  const result = flatten(renderContentItems({ config, hass, templates }));
  for (const expected of ["ha-state-icon", "blue", "green", "pink", "mdi:car", "static", ">0</span>"]) assert.ok(result.includes(expected), expected);
});
test("picture source, dimensions, visibility, border and aliases", () => {
  const config = { entity: "sensor.level", picture: { entity: "sensor.level", template: "{{ image }}",
    size: 80, border_width: 3, background_color: "white", background_color_conditions: [{ ...match, color: "navy" }],
    border_color: "red", border_color_conditions: [{ ...match, color: "gold" }],
    picture_conditions: [{ entity: "switch.test", equals: "on", src: "/on.png" }], visibility },
    border: { thickness: 9, visibility } };
  assert.equal(getPictureSource(config, hass, templates), "/on.png");
  assert.equal(getPictureSource({ picture: { template: "{{ image }}" } }, hass, templates), "/template.png");
  assert.equal(getBorderColor(config, hass), "gold");
  assert.equal(getPictureBackground(config, hass), "navy");
  assert.equal(shouldShowBorder(config, hass, templates), true);
  const result = flatten(renderPictureSection({ config, hass, templates }));
  for (const expected of ["/on.png", "80px", "3px", "navy", "gold"]) assert.ok(result.includes(expected), expected);
  config.picture.visibility = [{ condition: "template", value_template: "{{ no }}" }];
  assert.equal(renderPictureSection({ config, hass, templates }), "");
  assert.equal(getCardBackground({ entity: "sensor.level", card_background: "red",
    card_background_conditions: [{ ...match, color: "blue" }] }, hass), "blue");
  assert.equal(getBorderColor({ border: { color_conditions: [{ entity: "switch.test", equals: "on", color: "red" }] } }, hass), "red");
});
test("ticker renders styles, icon templates and visibility", () => {
  const ticker = { template: "{{ text }}", icon: { template: "{{ icon }}", icon_color: "lime" },
    entity: "sensor.level", bold_conditions: [{ ...match, bold: true }],
    italic_conditions: [{ ...match, italic: true }], font_size_conditions: [{ ...match, font_size: "2rem" }],
    font_family: "monospace", text_color_conditions: [{ ...match, color: "gold" }],
    background_color_conditions: [{ ...match, color: "navy" }], speed: 60, direction: "right", visibility };
  const result = renderTickerSection({ config: { ticker }, hass, templates, tickerId: "test" });
  assert.equal(result.isVisible, true);
  for (const expected of ["ticker-duplicate", "Live", "mdi:car", "lime", "bold", "italic", "2rem", "monospace", "gold", "navy"]) assert.ok(flatten(result.template).includes(expected), expected);
  assert.equal(renderTickerSection({ config: { ticker: { ...ticker, visibility: [{ condition: "template", value_template: "{{ no }}" }] } }, hass, templates, tickerId: "test" }).isVisible, false);
});
test("actions dispatch correct targets and safely ignore incomplete actions", () => {
  const calls = [];
  const env = Object.fromEntries(["moreInfo", "navigate", "openUrl", "callService"].map(key => [key, (...args) => calls.push([key, ...args])]));
  executeCardAction(undefined, "switch.test", env);
  executeCardAction({ action: "toggle", entity: "switch.other" }, "switch.test", env);
  executeCardAction({ action: "navigate", navigation_path: "/lovelace" }, undefined, env);
  executeCardAction({ action: "url", url_path: "https://example.com" }, undefined, env);
  executeCardAction({ action: "perform-action", perform_action: "light.turn_on", data: { brightness: 42 }, target: { entity_id: "light.test" } }, undefined, env);
  executeCardAction({ action: "call-service", service: "light.turn_off", service_data: {} }, undefined, env);
  executeCardAction({ action: "none" }, "switch.test", env);
  executeCardAction({ action: "perform-action", service: "invalid" }, undefined, env);
  assert.deepEqual(calls, [["moreInfo", "switch.test"], ["callService", "homeassistant", "toggle", { entity_id: "switch.other" }],
    ["navigate", "/lovelace"], ["openUrl", "https://example.com"],
    ["callService", "light", "turn_on", { brightness: 42 }, { entity_id: "light.test" }],
    ["callService", "light", "turn_off", {}, undefined]]);
});
test("all visibility and picture templates subscribe and stop", async () => {
  const renderer = new TemplateRenderer(), subscriptions = [];
  renderer.start({ picture: { condition_template: "{{ picture }}", visibility,
    picture_conditions: [{ template: "{{ scene }}" }] }, border: { condition_template: "{{ border }}" },
    content_items: [{ template: "{{ text }}", icon: { template: "{{ icon }}" } }],
    ticker: { condition_template: "{{ ticker }}" } }, {
    subscribeMessage: async (handler, message) => { subscriptions.push(message.template); return () => {}; }
  }, () => {});
  await new Promise(resolve => setImmediate(resolve));
  for (const name of ["yes", "no", "picture", "scene", "border", "text", "icon", "ticker"]) assert.ok(subscriptions.includes(`{{ ${name} }}`), name);
  renderer.stop();
});

test("native entity_id conditions support lists and dynamic bounds", () => {
  assert.equal(checkCondition({ visibility: [{ condition: "state", entity_id: ["switch.test"], state: "on" }] }, hass), true);
  assert.equal(checkCondition({ visibility: [{ condition: "numeric_state", entity_id: "sensor.level", above: "sensor.level" }] }, hass), false);
  assert.equal(checkCondition({ visibility: [{ condition: "numeric_state", entity_id: "sensor.level", above: "0", below: "50" }] }, hass), true);
  assert.equal(checkCondition({ visibility: [{ condition: "not", conditions: [
    { condition: "state", entity_id: "switch.test", state: "on" },
    { condition: "state", entity_id: "switch.test", state: "off" }
  ] }] }, hass), false);
});
test("picture templates, source fallbacks and legacy sizing", () => {
  const config = { entity: "sensor.level", picture: { entity: "sensor.level", attribute: "entity_picture",
    picture_conditions: [{ entity: "switch.test", equals: "on", template: "{{ image }}" }] },
    border: { width: 70, thickness: 2, color: "red" } };
  assert.equal(getPictureSource(config, hass, templates), "/template.png");
  config.picture.picture_conditions = [];
  const result = flatten(renderPictureSection({ config, hass, templates }));
  for (const expected of ["/level.png", "70px", "2px", "red"]) assert.ok(result.includes(expected));
});

test("legacy picture colors and ticker entity values use the documented fallbacks", () => {
  const config = { entity: "sensor.level", picture: "/art.png", picture_background: "red",
    picture_background_conditions: [{ entity: "switch.test", equals: "on", color: "blue" }], border_color: "gold" };
  assert.equal(getPictureBackground(config, hass), "blue");
  assert.equal(getBorderColor(config, hass), "gold");
  const result = renderTickerSection({ config: { entity: "sensor.level",
    ticker: { entity: "sensor.level", attribute: "count", icon: "switch.test", icon_color_conditions: [{ entity: "switch.test", equals: "on", color: "pink" }] } },
    hass, templates, tickerId: "test" });
  assert.equal(result.isVisible, true);
  for (const expected of ["ha-state-icon", "pink", ">0</span>"]) assert.ok(flatten(result.template).includes(expected));
});

test("inline Jinja display fields subscribe, resolve and preserve literal actions", async () => {
  const { collectInlineTemplates, resolveInlineTemplates } = require("../src/core/inline-templates.ts");
  const config = { entity: "sun.sun", background_color: "{{ color }}",
    content_items: [{ text: "{{ text }}", bold: "{{ bold }}", font_size: "{{ size }}", icon: "{{ icon }}" }],
    ticker: { speed: "{{ speed }}", direction: "{{ direction }}" },
    tap_action: { action: "perform-action", data: { color: "{{ literal }}" } } };
  const values = { "{{ color }}": "navy", "{{ text }}": "Sunrise", "{{ bold }}": "True", "{{ size }}": "18",
    "{{ icon }}": "mdi:weather-sunny", "{{ speed }}": "0", "{{ direction }}": "right" };
  const found = [];
  collectInlineTemplates(config, template => found.push(template));
  assert.deepEqual(found.sort(), Object.keys(values).sort());
  const resolved = resolveInlineTemplates(config, { getCached: template => values[template] });
  assert.equal(resolved.background_color, "navy");
  assert.equal(resolved.content_items[0].bold, true);
  assert.equal(resolved.content_items[0].font_size, 18);
  assert.equal(resolved.content_items[0].icon, "mdi:weather-sunny");
  assert.equal(resolved.ticker.speed, 0);
  assert.equal(resolved.tap_action.data.color, "{{ literal }}");
  const renderer = new TemplateRenderer(), handlers = new Map();
  renderer.start(config, { subscribeMessage: async (handler, message) => {
    handlers.set(message.template, handler); return () => {};
  } }, () => {});
  assert.equal(handlers.size, Object.keys(values).length);
  handlers.get("{{ color }}")({ result: "purple" });
  assert.equal(resolveInlineTemplates(config, renderer).background_color, "purple");
  renderer.stop();
});

test("inline template values reach the content and ticker renderers", () => {
  const { resolveInlineTemplates } = require("../src/core/inline-templates.ts");
  const config = resolveInlineTemplates({ content_items: [{ text: "{{ text }}", italic: "{{ yes }}", text_color: "{{ color }}" }],
    ticker: { text: "{{ text }}", speed: "{{ speed }}" } },
    { getCached: key => ({ "{{ text }}": "Daylight", "{{ yes }}": "on", "{{ color }}": "gold", "{{ speed }}": "50" })[key] });
  const output = flatten(renderContentItems({ config, hass, templates }));
  for (const expected of ["Daylight", "italic", "gold"]) assert.ok(output.includes(expected));
  assert.equal(renderTickerSection({ config, hass, templates, tickerId: "inline" }).isVisible, true);
});

test("all documented inline field names accept Jinja and ordinary values stay literal", () => {
  const { isInlineTemplate, resolveInlineTemplates } = require("../src/core/inline-templates.ts");
  const fields = "picture src text name value icon color background_color picture_background card_background border_color icon_color text_color font_family font_size align bold italic size border_width width thickness speed direction".split(" ");
  for (const field of fields) {
    assert.equal(isInlineTemplate(field, "{{ value }}"), true, field);
    assert.equal(isInlineTemplate(field, "literal"), false, field);
  }
  assert.equal(isInlineTemplate("entity", "{{ value }}"), false);
  assert.equal(resolveInlineTemplates({ content_items: [{ text: "{{ pending }}" }] },
    { getCached: () => undefined }).content_items[0].text, undefined);
});
