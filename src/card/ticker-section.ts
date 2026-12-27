import { html, TemplateResult } from "lit";
import { DynamicEntityCardConfig, TickerConfig } from "../types";
import { checkCondition } from "../core/conditions";
import { resolveCardIcon, renderCardIcon } from "./icon-renderer";
import { getConditionalColor } from "../core/colors";
import { getConditionalBold, getConditionalItalic, getConditionalFontSize } from "../core/formatting";
import { getTickerValue } from "../rendering/ticker-renderer";
import { TemplateRenderer } from "./template-renderer";

export interface TickerRenderResult {
  template: TemplateResult | "";
  isVisible: boolean;
}

interface TickerRenderContext {
  config: DynamicEntityCardConfig;
  hass: any;
  templates: TemplateRenderer;
  tickerId: string;
}

export function renderTickerSection({ config, hass, templates, tickerId }: TickerRenderContext): TickerRenderResult {
  const ticker = config.ticker;
  if (!ticker) return { template: "", isVisible: false };

  const tickerConditionMet = checkCondition(ticker, hass, templates);
  const tickerValue = resolveTickerValue(ticker, hass, templates);

  if (!tickerConditionMet || !tickerValue) {
    return { template: "", isVisible: false };
  }

  const tickerIconData = resolveCardIcon(ticker.icon, hass, templates);
  const tickerIconColorBase = tickerIconData.config?.icon_color ?? ticker?.icon_color ?? ticker?.text_color;
  const tickerIconColor = getConditionalColor(
    tickerIconColorBase,
    tickerIconData.config?.icon_color_conditions ?? ticker.icon_color_conditions,
    tickerIconData.entity ?? ticker.entity ?? config.entity,
    hass
  );

  const styleEntity = ticker.entity ?? config.entity;
  const tickerBold = getConditionalBold(ticker.bold, ticker.bold_conditions, styleEntity, hass);
  const tickerItalic = getConditionalItalic(ticker.italic, ticker.italic_conditions, styleEntity, hass);
  const tickerFontSize = getConditionalFontSize(ticker.font_size, ticker.font_size_conditions, styleEntity, hass);
  const tickerTextColor = getConditionalColor(ticker.text_color, ticker.text_color_conditions, styleEntity, hass);
  const tickerBackgroundColor = getConditionalColor(ticker.background_color, ticker.background_color_conditions, styleEntity, hass);

  const tickerClasses = `ticker-text ${tickerBold ? "bold" : ""} ${tickerItalic ? "italic" : ""}`;
  const tickerStyles = `${ticker.font_family ? `font-family: ${ticker.font_family};` : ""}${tickerTextColor ? `color: ${tickerTextColor};` : ""}${tickerFontSize ? `font-size: ${tickerFontSize};` : ""}`;

  const hasIcon = Boolean(tickerIconData.icon || tickerIconData.stateObject);

  return {
    isVisible: true,
    template: html`
      <div class="ticker ${hasIcon ? "has-icon" : ""}" style="${tickerBackgroundColor ? `background-color: ${tickerBackgroundColor}` : ""}">
        ${hasIcon
          ? html`
              <div class="ticker-icon">
                ${renderCardIcon(tickerIconData, hass, tickerIconColor)}
              </div>
            `
          : ""}
        <div class="ticker-content" id="ticker-content-${tickerId}">
          <div class="ticker-wrapper no-scroll" id="ticker-wrapper-${tickerId}">
            <span class="ticker-copy"><span class="${tickerClasses}" style="${tickerStyles}">${tickerValue}</span></span>
            <span class="ticker-copy ticker-duplicate" aria-hidden="true"><span class="${tickerClasses}" style="${tickerStyles}">${tickerValue}</span></span>
          </div>
        </div>
      </div>
    `,
  };
}

function resolveTickerValue(ticker: TickerConfig, hass: any, templates: TemplateRenderer) {
  if (ticker.template) {
    return templates.getCached(ticker.template);
  }
  return getTickerValue(ticker, hass);
}
