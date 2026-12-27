import { DynamicEntityCardConfig } from "../types";
import { TemplateRenderer } from "../card/template-renderer";

// These fields accept a rendered value. Entity IDs and action targets remain literal.
const fields = new Set([
  "picture", "src", "text", "name", "value", "icon", "color", "background_color",
  "picture_background", "card_background", "border_color", "icon_color", "text_color",
  "font_family", "font_size", "align", "bold", "italic", "size", "border_width",
  "width", "thickness", "speed", "direction"
]);
const booleans = new Set(["bold", "italic"]);
const lengths = new Set(["font_size", "size", "border_width", "width", "thickness", "speed"]);

export function isInlineTemplate(key: string, value: unknown): value is string {
  return fields.has(key) && typeof value === "string" && /\{\{|\{%|\{#/.test(value);
}

export function collectInlineTemplates(value: unknown, add: (template: string) => void): void {
  if (Array.isArray(value)) {
    value.forEach(item => collectInlineTemplates(item, add));
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (key === "tap_action") continue;
      if (isInlineTemplate(key, child)) add(child);
      else collectInlineTemplates(child, add);
    }
  }
}

export function resolveInlineTemplates(config: DynamicEntityCardConfig, templates: Pick<TemplateRenderer, "getCached">): DynamicEntityCardConfig {
  function resolve(value: unknown, key = ""): unknown {
    if (isInlineTemplate(key, value)) {
      const rendered = templates.getCached(value);
      if (rendered === undefined) return undefined;
      if (booleans.has(key)) return ["true", "1", "yes", "on"].includes(rendered.trim().toLowerCase());
      if (lengths.has(key) && /^-?\d+(\.\d+)?$/.test(rendered.trim())) return Number(rendered);
      return rendered;
    }
    if (Array.isArray(value)) return value.map(item => resolve(item));
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([name, child]) => [name, name === "tap_action" ? child : resolve(child, name)]));
    }
    return value;
  }
  return resolve(config) as DynamicEntityCardConfig;
}
