import { LitElement, html } from "lit";
import "./dynamic-entity-card-editor";
import { property } from "lit/decorators.js";
import { DynamicEntityCardConfig } from "./types";
import { cardStyles } from "./styles/card-styles";
import { TemplateRenderer } from "./card/template-renderer";
import { renderPictureSection } from "./card/picture-section";
import { renderContentItems } from "./card/content-section";
import { renderTickerSection } from "./card/ticker-section";
import { scheduleTickerOverflowCheck } from "./card/ticker-overflow";
import { resolveInlineTemplates } from "./core/inline-templates";
import { executeCardAction } from "./card/card-action";
import { getCardBackground } from "./rendering/card-renderer";

declare global {
  interface Window {
    customCards: Array<{ type: string; name: string; description: string; preview?: boolean }>;
  }
}

export class DynamicEntityCard extends LitElement {
  @property({ type: Object }) hass!: any;
  @property({ type: Object }) config!: DynamicEntityCardConfig;

  private _tickerId = Math.random().toString(36).substring(7);
  private _templates = new TemplateRenderer();
  private _resizeObserver?: ResizeObserver;
  private _overflowFrame = 0;
  private _tickerObserved: Element[] = [];

  static styles = cardStyles;

  static getConfigElement() {
    return document.createElement("dynamic-entity-card-editor");
  }

  static getStubConfig(hass?: { states?: Record<string, { state: string }> }, entities: string[] = [], fallback: string[] = []) {
    const available = [...entities, ...fallback].filter(id =>
      hass?.states?.[id] && !["unknown", "unavailable"].includes(hass.states[id].state));
    const entity = ["person.", "light.", "sensor."].map(prefix =>
      available.find(id => id.startsWith(prefix))).find(Boolean) || available[0];
    if (entity) return { layout: "modern", entity };
    // Keep the picker useful when there are no available entities.
    return {
      layout: "modern",
      name: "Living room",
      icon: "mdi:home-thermometer",
      content_items: [{ text: "Comfort at home" }],
      ticker: { text: "Comfortable", icon: "mdi:check-circle", background_color: "#286447", text_color: "#ffffff" }
    };
  }

  getCardSize() {
    // HA masonry uses this estimate to balance columns. Sections use getGridOptions.
    const config = this.config;
    if (!config) return 1;
    const rows = config.content_items?.length ?? 0;
    const modern = config.layout === "modern" || (!config.layout && !!config.entity && !rows);
    const picture = !!config.picture;
    const base = config.layout === "hero" && picture ? 4
      : config.layout === "centered" && picture ? 3
      : modern ? (config.card_size === "large" ? 3 : 2)
      : picture ? 2 : 1;
    const extraRows = modern ? rows : Math.max(0, rows - 1);
    return base + Math.ceil(extraRows / 2) + (config.ticker ? 1 : 0);
  }

  getGridOptions() {
    return { columns: this.config?.card_size === "square" ? 6 : 12,
      min_columns: 3, rows: "auto" };
  }

  setConfig(config: DynamicEntityCardConfig) {
    if (config.entity === undefined && !config.picture && !config.content_items?.length && !config.ticker) {
      throw new Error("Define an entity, picture, content_items or ticker");
    }
    this.config = config;

    const cardSize = config.card_size || "auto";
    this.setAttribute("card_size", cardSize);
  }

  connectedCallback() {
    super.connectedCallback();
    if (typeof ResizeObserver !== "undefined") {
      this._resizeObserver = new ResizeObserver(() => this._checkTickerOverflow());
      this._resizeObserver.observe(this);
    }
    if (this.config && this.hass) this._startTemplates();
  }

  disconnectedCallback() {
    this._templates.stop();
    this._resizeObserver?.disconnect();
    this._tickerObserved = [];
    cancelAnimationFrame(this._overflowFrame);
    super.disconnectedCallback();
  }

  private _startTemplates() {
    this._templates.start(this.config, this.hass?.connection, () => this.requestUpdate());
  }

  updated(changedProperties: Map<string, any>) {
    super.updated(changedProperties);
    if (!this.hass || !this.config) return;
    const previousHass = changedProperties.get("hass");
    if (changedProperties.has("config") ||
        (changedProperties.has("hass") && previousHass?.connection !== this.hass.connection)) {
      this._startTemplates();
    }
    const content = this.shadowRoot?.getElementById(`ticker-content-${this._tickerId}`);
    const text = this.shadowRoot?.getElementById(`ticker-wrapper-${this._tickerId}`)?.querySelector(".ticker-text");
    const observed = [content, text].filter((el): el is HTMLElement => !!el);
    if (observed.length !== this._tickerObserved.length || observed.some((el, i) => el !== this._tickerObserved[i])) {
      this._tickerObserved.forEach(el => this._resizeObserver?.unobserve(el));
      observed.forEach(el => this._resizeObserver?.observe(el));
      this._tickerObserved = observed;
    }
    this._checkTickerOverflow();
  }

  private _checkTickerOverflow() {
    cancelAnimationFrame(this._overflowFrame);
    this._overflowFrame = requestAnimationFrame(() =>
      scheduleTickerOverflowCheck(this.shadowRoot, this._tickerId, this.config?.ticker));
  }

  private _onTap() {
    executeCardAction(this.config.tap_action, this.config.entity, {
      moreInfo: entity => this.dispatchEvent(new CustomEvent("hass-more-info", {
        detail: { entityId: entity }, bubbles: true, composed: true
      })),
      navigate: path => {
        window.history.pushState(null, "", path);
        window.dispatchEvent(new Event("location-changed"));
      },
      openUrl: url => { window.open(url, "_blank", "noopener,noreferrer"); },
      callService: (domain, service, data, target) => this.hass.callService(domain, service, data, target)
    });
  }

  render() {
    if (!this.hass || !this.config) return html``;
    if (this.config.entity === "" && !this.config.picture && !this.config.content_items?.length && !this.config.ticker) {
      return html`<ha-card>Select an entity in the card editor.</ha-card>`;
    }

    const config = resolveInlineTemplates(this.config, this._templates);
    const cardBackground = getCardBackground(config, this.hass);
    const modern = config.layout === "modern" ||
      (!config.layout && !!config.entity && !config.content_items?.length);
    const entity = config.entity ? this.hass.states?.[config.entity] : undefined;
    const name = config.name ?? entity?.attributes?.friendly_name ?? config.entity;
    const state = entity?.state;
    const displayState = entity && this.hass.formatEntityState
      ? this.hass.formatEntityState(entity) : state?.replace(/_/g, " ");
    const fallbackAvatar = modern && !config.picture && (!!config.icon || (!!entity && !entity.attributes?.entity_picture));
    const pictureConfig = modern && !config.picture && config.entity
      ? { ...config, picture: { entity: config.entity } } : config;
    const tickerRender = renderTickerSection({
      config: config,
      hass: this.hass,
      templates: this._templates,
      tickerId: this._tickerId,
    });

    const tickerConfigured = !!config.ticker;
    const tickerContainerClasses = [
      "ticker-container",
      tickerConfigured ? "configured" : "",
      tickerRender.isVisible ? "has-ticker" : ""
    ].filter(Boolean).join(" ");

    return html`
      <ha-card class="flex ${modern ? "modern" : "classic"} layout-${config.layout ?? "auto"}" @click=${this._onTap}
        role=${(config.tap_action?.action ?? (config.entity ? "more-info" : "none")) === "none" ? "group" : "button"}
        tabindex=${(config.tap_action?.action ?? (config.entity ? "more-info" : "none")) === "none" ? -1 : 0}
        @keydown=${(event: KeyboardEvent) => {
          if ((event.key === "Enter" || event.key === " ") &&
              (config.tap_action?.action ?? (config.entity ? "more-info" : "none")) !== "none") {
            event.preventDefault();
            this._onTap();
          }
        }} style="${cardBackground ? `background: ${cardBackground};` : ""}">
        <div class="card-content">
          ${fallbackAvatar
            ? html`<div class="avatar-fallback" aria-hidden="true">
                ${config.icon ? html`<ha-icon icon=${config.icon}></ha-icon>` : String(name ?? "?").charAt(0).toUpperCase()}
              </div>`
            : renderPictureSection({ config: pictureConfig, hass: this.hass, templates: this._templates })}
          <div class="content">
            ${modern && name ? html`<div class="person-name">${name}</div>` : ""}
            ${modern && config.show_state !== false && state
              ? html`<div class="person-state"><span class="status-dot" data-state=${state}></span>${displayState}</div>` : ""}
            ${renderContentItems({ config: config, hass: this.hass, templates: this._templates })}
          </div>
        </div>
        <div class="${tickerContainerClasses}">
          ${tickerRender.isVisible ? tickerRender.template : ""}
        </div>
      </ha-card>
    `;
  }
}

// Register both names so existing dashboards continue to work.
if (!customElements.get("dynamic-entity-card")) {
  customElements.define("dynamic-entity-card", DynamicEntityCard);
}
if (!customElements.get("ha-person-card")) {
  customElements.define("ha-person-card", class extends DynamicEntityCard {});
}

window.customCards = window.customCards || [];
if (!window.customCards.some(card => card.type === "dynamic-entity-card")) {
  window.customCards.push({
    type: "dynamic-entity-card",
    name: "Dynamic Entity Card",
    description: "A customizable entity card with conditional styling, layouts and status ribbons",
    preview: true,
  });
}

const registeredCard = window.customCards.find(card => card.type === "dynamic-entity-card");
if (registeredCard) registeredCard.preview = true;
