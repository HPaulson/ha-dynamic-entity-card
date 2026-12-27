const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const yaml = require("js-yaml");
const fixture = yaml.load(fs.readFileSync("tests/fixtures/schema-coverage.yaml", "utf8"));

test("every declared YAML field has a coverage fixture", () => {
  const files = ["src/types/config.ts", "src/types/conditions.ts"];
  let count = 0;
  for (const file of files) {
    const ast = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
    for (const node of ast.statements.filter(ts.isInterfaceDeclaration)) {
      const name = node.name.text;
      assert.ok(fixture[name], "Missing fixture for " + name);
      for (const member of node.members.filter(ts.isPropertySignature)) {
        const field = member.name.getText(ast);
        assert.ok(Object.hasOwn(fixture[name], field), `Missing ${name}.${field}`);
        count++;
      }
    }
  }
  assert.ok(count > 100);
});

test("coverage fixtures exercise the corresponding render and action paths", () => {
  const { flatten } = require("./helpers.js");
  const { renderContentItems } = require("../src/card/content-section.ts");
  const { renderPictureSection } = require("../src/card/picture-section.ts");
  const { renderTickerSection } = require("../src/card/ticker-section.ts");
  const { resolveCardIcon } = require("../src/card/icon-renderer.ts");
  const { checkCondition } = require("../src/core/conditions.ts");
  const { executeCardAction } = require("../src/card/card-action.ts");
  const { getConditionalColor } = require("../src/core/colors.ts");
  const formatting = require("../src/core/formatting.ts");
  const hass = { states: { "sun.sun": { state: "above_horizon", attributes: { elevation: 10, entity_picture: "/day.svg" } } } };
  const templates = { getCached: template => template.includes("mdi:") ? "mdi:weather-sunny" :
    template.includes("/local/") ? "/local/day.svg" : template.includes("true") ? "true" : "Observatory" };
  const config = { ...fixture.DynamicEntityCardConfig, picture: fixture.PictureConfig, border: fixture.BorderConfig,
    default: fixture.DefaultConfig, content_items: [fixture.ContentItem], ticker: fixture.TickerConfig };
  assert.ok(flatten(renderPictureSection({ config, hass, templates })).includes("/local/night.svg"));
  assert.ok(flatten(renderContentItems({ config, hass, templates })).includes("Observatory"));
  assert.equal(renderTickerSection({ config, hass, templates, tickerId: "fixture" }).isVisible, true);
  assert.equal(resolveCardIcon(fixture.IconConfig, hass, templates).icon, "mdi:weather-sunny");
  assert.equal(checkCondition(fixture.BaseConditional, hass, templates), true);
  assert.equal(getConditionalColor("black", [fixture.ColorCondition], "sun.sun", hass), "gold");
  assert.equal(formatting.getConditionalBold(false, [fixture.BoldCondition], "sun.sun", hass), true);
  assert.equal(formatting.getConditionalItalic(false, [fixture.ItalicCondition], "sun.sun", hass), true);
  assert.equal(formatting.getConditionalAlign("left", [fixture.AlignCondition], "sun.sun", hass), "center");
  assert.equal(formatting.getConditionalFontSize(10, [fixture.FontSizeCondition], "sun.sun", hass), "16pt");
  let called;
  executeCardAction(fixture.CardActionConfig, "sun.sun", { callService: (...args) => { called = args; } });
  assert.deepEqual(called, ["light", "turn_on", { brightness: 100 }, { entity_id: "light.example" }]);
});
