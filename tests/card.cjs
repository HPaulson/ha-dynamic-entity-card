const { test } = require("node:test");
const assert = require("node:assert/strict");
require("./helpers.js");
const Module = require("node:module"), load = Module._load;
const tags = new Map();
global.customElements = { get: tag => tags.get(tag), define: (tag, ctor) => tags.set(tag, ctor) };
global.window = { customCards: [] };
Module._load = function(request, ...args) {
  if (request === "lit") return {
    LitElement: class { setAttribute(key, value) { this[key] = value; } },
    html: (strings, ...values) => ({ strings: [...strings], values }),
    css: (strings, ...values) => ({ strings: [...strings], values })
  };
  if (request === "lit/decorators.js") return { property: () => () => {} };
  return load.call(this, request, ...args);
};
const { DynamicEntityCard } = require("../src/dynamic-entity-card.ts");

test("card registration, config validation and section sizing", () => {
  assert.equal(tags.get("dynamic-entity-card"), DynamicEntityCard);
  assert.ok(tags.has("ha-person-card"));
  assert.ok(tags.has("dynamic-entity-card-editor"));
  assert.ok(tags.has("ha-person-card-editor"));
  const card = new DynamicEntityCard();
  assert.throws(() => card.setConfig({}));
  for (const size of [undefined, "square", "wide", "large"]) {
    card.setConfig({ entity: "sun.sun", card_size: size });
    assert.equal(card.getGridOptions().columns, size === "square" ? 6 : 12);
    assert.equal(card.card_size, size ?? "auto");
  }
  card.setConfig({ ticker: { text: "Status" } });
  assert.equal(card.getCardSize(), 2);
});

test("every layout renders with name and state controls", () => {
  const { flatten } = require("./helpers.js");
  const card = new DynamicEntityCard();
  card.hass = { states: { "sun.sun": { state: "above_horizon", attributes: { friendly_name: "Sun" } } },
    formatEntityState: () => "Above horizon" };
  for (const layout of ["modern", "classic", "hero", "centered", "compact"]) {
    card.setConfig({ entity: "sun.sun", layout, name: "Observatory", icon: "mdi:weather-sunny" });
    const output = flatten(card.render());
    assert.ok(output.includes("layout-" + layout));
    if (layout === "modern") {
      assert.ok(output.includes("Observatory"));
      assert.ok(output.includes("Above horizon"));
      card.setConfig({ entity: "sun.sun", layout, show_state: false });
      assert.ok(!flatten(card.render()).includes("Above horizon"));
    }
  }
});

test("masonry estimates account for hero, centered and ribbon layouts", () => {
  const card = new DynamicEntityCard();
  card.setConfig({ layout: "hero", picture: "/art.png", content_items: [{ text: "Daybreak" }] });
  const hero = card.getCardSize();
  card.setConfig({ layout: "compact", content_items: [{ text: "Compact" }] });
  assert.ok(hero > card.getCardSize());
  card.setConfig({ layout: "centered", picture: "/art.png", ticker: { text: "Status" } });
  assert.ok(card.getCardSize() >= 4);
});

test("picker uses an available entity or a self-contained preview", () => {
  assert.equal(window.customCards.find(card => card.type === "dynamic-entity-card").preview, true);
  assert.equal(DynamicEntityCard.getStubConfig({states:{"person.alex":{state:"home"}}}, ["person.alex"]).entity, "person.alex");
  const stub = DynamicEntityCard.getStubConfig();
  assert.ok(stub.content_items.length && stub.ticker.text);
  const card = new DynamicEntityCard();
  card.setConfig(stub);
});
