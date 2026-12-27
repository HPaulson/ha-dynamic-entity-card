import { html, TemplateResult } from "lit";
import { IconConfig } from "../types";
import { TemplateRenderer } from "./template-renderer";
import { isEntityId } from "../utils/entity-utils";

export interface ResolvedIcon {
  icon?: string;
  stateObject?: any;
  entity?: string;
  config?: IconConfig;
}

export function resolveCardIcon(value: string | IconConfig | undefined, hass: any, templates: TemplateRenderer): ResolvedIcon {
  const config = typeof value === "object" ? value : undefined;
  const name = config?.template ? templates.getCached(config.template)
    : typeof value === "string" ? value : config?.value ?? config?.name;
  if (!name) return { config };
  if (isEntityId(name)) return { config, entity: name, stateObject: hass?.states?.[name] };
  return { config, icon: name };
}

export function renderCardIcon(icon: ResolvedIcon, hass: any, color?: string): TemplateResult | "" {
  const style = color ? `color: ${color}` : "";
  if (icon.stateObject) {
    return html`<ha-state-icon .hass=${hass} .stateObj=${icon.stateObject} style=${style}></ha-state-icon>`;
  }
  return icon.icon ? html`<ha-icon icon=${icon.icon} style=${style}></ha-icon>` : "";
}
