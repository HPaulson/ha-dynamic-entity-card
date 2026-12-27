import { html, TemplateResult } from "lit";
import { DynamicEntityCardConfig, ContentItem } from "../types";
import { checkCondition } from "../core/conditions";
import { getConditionalColor } from "../core/colors";
import { getConditionalBold, getConditionalAlign, getConditionalItalic, getConditionalFontSize } from "../core/formatting";
import { getContentValue } from "../rendering/content-renderer";
import { resolveCardIcon, renderCardIcon } from "./icon-renderer";
import { TemplateRenderer } from "./template-renderer";

interface ContentRenderContext {
  config: DynamicEntityCardConfig;
  hass: any;
  templates: TemplateRenderer;
}

export function renderContentItems({ config, hass, templates }: ContentRenderContext): Array<TemplateResult | string> {
  return (config.content_items ?? [])
    .map((item, index) => renderContentItem(item, index, config, hass, templates))
    .filter(Boolean) as Array<TemplateResult | string>;
}

function renderContentItem(
  item: ContentItem,
  index: number,
  config: DynamicEntityCardConfig,
  hass: any,
  templates: TemplateRenderer
): TemplateResult | "" {
  const defaults = config.default || {};
  const mergedItem: ContentItem = {
    ...item,
    entity: item.entity ?? defaults.entity,
    align: item.align ?? defaults.align,
    align_conditions: item.align_conditions ?? defaults.align_conditions,
    bold: item.bold ?? defaults.bold,
    bold_conditions: item.bold_conditions ?? defaults.bold_conditions,
    italic: item.italic ?? defaults.italic,
    italic_conditions: item.italic_conditions ?? defaults.italic_conditions,
    font_family: item.font_family ?? defaults.font_family,
    font_size: item.font_size ?? defaults.font_size,
    font_size_conditions: item.font_size_conditions ?? defaults.font_size_conditions,
    text_color: item.text_color ?? defaults.text_color,
    text_color_conditions: item.text_color_conditions ?? defaults.text_color_conditions,
    background_color: item.background_color ?? defaults.background_color,
    background_color_conditions: item.background_color_conditions ?? defaults.background_color_conditions,
    icon_color: item.icon_color ?? defaults.icon_color,
    icon_color_conditions: item.icon_color_conditions ?? defaults.icon_color_conditions,
  };

  if (!checkCondition(mergedItem, hass, templates)) return "";

  const value = resolveValue(mergedItem, hass, templates);
  const iconData = resolveCardIcon(mergedItem.icon, hass, templates);

  if (!value && !iconData.icon && !iconData.stateObject) return "";

  const styleEntity = mergedItem.entity ?? config.entity;
  const color = getConditionalColor(iconData.config?.icon_color ?? mergedItem.icon_color,
    iconData.config?.icon_color_conditions ?? mergedItem.icon_color_conditions, iconData.entity ?? styleEntity, hass);
  const textColor = getConditionalColor(mergedItem.text_color, mergedItem.text_color_conditions, styleEntity, hass);
  const backgroundColor = getConditionalColor(mergedItem.background_color, mergedItem.background_color_conditions, styleEntity, hass);
  const align = getConditionalAlign(mergedItem.align, mergedItem.align_conditions, styleEntity, hass);
  const bold = getConditionalBold(mergedItem.bold, mergedItem.bold_conditions, styleEntity, hass);
  const italic = getConditionalItalic(mergedItem.italic, mergedItem.italic_conditions, styleEntity, hass);
  const fontSize = getConditionalFontSize(mergedItem.font_size, mergedItem.font_size_conditions, styleEntity, hass);

  const alignClass = !mergedItem.align && !mergedItem.align_conditions?.length ? "align-auto" : `align-${align}`;
  const boldClass = bold ? "bold" : "";
  const italicClass = italic ? "italic" : "";
  const secondaryClass = index > 0 && !bold ? "secondary" : "";

  return html`
    <div class="content-item ${alignClass} ${boldClass} ${italicClass} ${secondaryClass}"
         style="${mergedItem.font_family ? `font-family: ${mergedItem.font_family};` : ""}${backgroundColor ? `background-color: ${backgroundColor};` : ""}${fontSize ? `font-size: ${fontSize};` : ""}">
      ${iconData.icon || iconData.stateObject
        ? html`<div class="icon">${renderCardIcon(iconData, hass, color)}</div>` : ""}
      ${value ? html`<span style="${textColor ? `color: ${textColor}` : ""}">${value}</span>` : ""}
    </div>
  `;
}

function resolveValue(item: ContentItem, hass: any, templates: TemplateRenderer) {
  if (item.template) {
    return templates.getCached(item.template);
  }
  return getContentValue(item, hass);
}
