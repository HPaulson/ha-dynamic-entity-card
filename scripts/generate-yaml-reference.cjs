const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const root = path.resolve(__dirname, "..");
const descriptions = {
  entity: "Entity ID used as the value or comparison context. See the section for its role.",
  attribute: "Read this attribute instead of the entity state. Pictures default to entity_picture.",
  template: "Home Assistant Jinja template. Its rendered result takes precedence over the static value.",
  src: "Image URL or local path.",
  background_color: "CSS background color.",
  background_color_conditions: "Ordered color overrides for the background.",
  size: "Portrait diameter as a CSS length or a number of pixels.",
  border_width: "Picture border thickness as a CSS length or a number of pixels.",
  border_color: "Picture border color.",
  border_color_conditions: "Ordered color overrides for the picture border.",
  picture_conditions: "Ordered image overrides. Each match supplies a URL or template.",
  align: "Text alignment.",
  align_conditions: "Ordered alignment overrides.",
  bold: "Use bold text.",
  bold_conditions: "Ordered bold overrides.",
  italic: "Use italic text.",
  italic_conditions: "Ordered italic overrides.",
  font_family: "CSS font family, including optional fallbacks.",
  font_size: "CSS font size or a number in points.",
  font_size_conditions: "Ordered font-size overrides.",
  text_color: "CSS text color.",
  text_color_conditions: "Ordered text-color overrides.",
  icon_color: "CSS icon color.",
  icon_color_conditions: "Ordered icon-color overrides.",
  value: "MDI icon name or entity ID.",
  name: "Card display name, or an alternate icon name or entity ID in an icon configuration.",
  text: "Static text. Takes precedence over an entity value.",
  icon: "MDI icon, entity ID, or icon configuration.",
  type: "Format an entity value as percentage, temperature, or rounded number.",
  format: "Capitalize words and replace underscores when type is absent.",
  width: "Legacy portrait diameter. Prefer picture.size.",
  thickness: "Legacy border thickness. Prefer picture.border_width.",
  color: "Border color or the color to apply when a color condition matches.",
  color_conditions: "Ordered border-color overrides.",
  speed: "Ticker speed in CSS pixels per second. Zero disables scrolling.",
  direction: "Ticker movement direction.",
  picture: "Image entity ID, URL, local path, or picture configuration.",
  picture_background: "Legacy picture background color. Prefer picture.background_color.",
  picture_background_conditions: "Legacy picture background overrides.",
  card_background: "Legacy alias for background_color.",
  card_background_conditions: "Legacy alias for background_color_conditions.",
  border: "Legacy picture border configuration.",
  card_size: "Section grid size. Square requests six columns; wide and large request twelve.",
  layout: "Card layout. Modern includes the entity name and state.",
  show_state: "Show the state in the modern layout.",
  default: "Shared defaults for content rows.",
  content_items: "Content rows in display order.",
  ticker: "Optional status ribbon.",
  tap_action: "Action performed when the card is activated.",
  action: "Action to perform.",
  navigation_path: "Dashboard path for navigate.",
  url_path: "URL for url.",
  perform_action: "Domain and service name for perform-action.",
  service: "Legacy service name for call-service.",
  data: "Service data for a service action.",
  service_data: "Legacy alias for data.",
  target: "Home Assistant service target.",
  above: "Exclusive numeric lower bound.",
  below: "Exclusive numeric upper bound.",
  equals: "State or numeric value to match, ignoring text case.",
  attribute: "Read this attribute instead of the entity state.",
  visibility: "HA-style conditions combined with AND. See visibility below.",
  condition_entity: "Legacy visibility entity.",
  condition_attribute: "Legacy visibility attribute.",
  condition_state: "Legacy allowed state or list of states.",
  condition_not_state: "Legacy excluded state or list of states.",
  condition_above: "Legacy exclusive numeric lower bound.",
  condition_below: "Legacy exclusive numeric upper bound.",
  condition_template: "Legacy Jinja visibility override. Prefer visibility with a template condition."
};
const names = ["DynamicEntityCardConfig", "PictureConfig", "BorderConfig", "DefaultConfig", "ContentItem",
  "IconConfig", "TickerConfig", "CardActionConfig", "BaseConditional", "ColorCondition", "BoldCondition",
  "ItalicCondition", "AlignCondition", "FontSizeCondition", "PictureCondition"];
const source = ["src/types/config.ts", "src/types/conditions.ts"].map(file =>
  ts.createSourceFile(file, fs.readFileSync(path.join(root,file),"utf8"), ts.ScriptTarget.Latest, true));
const interfaces = new Map(source.flatMap(file => file.statements.filter(ts.isInterfaceDeclaration)
  .map(node => [node.name.text, node])));
let out = `# YAML reference

This reference is generated from the card's TypeScript interfaces. Run \`node scripts/generate-yaml-reference.cjs\` after changing the schema.

## Inline templates

Common display fields accept Jinja directly. Supported field names are picture, src, text, name, value, icon, color, background_color, picture_background, card_background, border_color, icon_color, text_color, font_family, font_size, align, bold, italic, size, border_width, width, thickness, speed and direction. Boolean results accept true, 1, yes or on. Numeric size results use the same units as numeric YAML values. Entity IDs and action targets remain literal. Explicit template fields continue to work.

## Visibility

Use \`visibility\` on a picture, border, content row or ticker. Conditions in the list must all pass. Supported HA-style conditions are \`state\` (entity, optional attribute, state and/or state_not), \`numeric_state\` (entity, optional attribute, above and/or below), \`and\`, \`or\`, \`not\` (nested conditions), and \`user\` (users list). Use \`entity_id\` for one entity or a list. The older \`entity\` spelling is also accepted. Numeric bounds can reference another entity. The card also supports \`template\` with \`value_template\`. Unknown conditions hide the item. Numeric bounds are exclusive. The card does not implement HA screen or location conditions.

\`\`\`yaml
content_items:
  - text: Solar production
    visibility:
      - condition: numeric_state
        entity_id: sensor.solar_power
        above: 100
      - condition: or
        conditions:
          - condition: state
            entity_id: sun.sun
            state: above_horizon
          - condition: template
            value_template: "{{ is_state('input_boolean.show_solar', 'on') }}"
\`\`\`

Legacy condition_* fields remain supported. When both forms are present, visibility must pass and the legacy rule must pass. A legacy condition_template replaces the other legacy checks. Template results true, 1, yes and on count as true.

Style and picture condition lists are evaluated in order. The first matching entry wins. An entry without comparison fields matches any available value. Specify entity to override the context entity and attribute to read an attribute. When no value matches, the static setting is used.

## Fields
`;
for (const name of names) {
  const node = interfaces.get(name);
  if (!node) throw Error("Missing interface " + name);
  const file = node.getSourceFile();
  const parent = node.heritageClauses?.map(c => c.getText(file)).join(" ");
  out += "\n### " + name + (parent ? " (" + parent + ")" : "") + "\n\n| Field | Type | Meaning |\n| --- | --- | --- |\n";
  for (const prop of node.members) {
    if (!ts.isPropertySignature(prop)) continue;
    const key = prop.name.getText(file);
    const description = descriptions[key];
    if (!description) throw Error("Missing description for " + name + "." + key);
    const type = prop.type.getText(file).replace(/\|/g, "\\|");
    out += "| `" + key + "` | `" + type + "` | " + description + " |\n";
  }
}
const dest = path.join(root, "docs/yaml-reference.md");
if (process.argv.includes("--check")) {
  if (fs.readFileSync(dest,"utf8") !== out) throw Error("YAML reference is out of date");
} else fs.writeFileSync(dest,out);
