import { LitElement, html, css, TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { DynamicEntityCardConfig } from "./types";
import { isEntityId } from "./utils/entity-utils";
import { EditorPath, readEditorValue, setEditorValue, sourceMode, changeSource, parseEditorNumber, moveEditorItem } from "./editor/config-utils";

type Choice = [string, string];
type InputKind = "text" | "number" | "entity" | "boolean" | "select" | "json" | "template";

export class DynamicEntityCardEditor extends LitElement {
  @property({ attribute: false }) hass: any;
  @property({ attribute: false }) private config?: DynamicEntityCardConfig;

  setConfig(config: DynamicEntityCardConfig) {
    this.config = config;
  }

  private value(path: EditorPath) {
    return readEditorValue(this.config, path);
  }

  private updateConfigValue(path: EditorPath, value: unknown) {
    if (!this.config || Object.is(readEditorValue(this.config, path), value)) return;
    this.config = setEditorValue(this.config, path, value);
    this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: this.config }, bubbles: true, composed: true
    }));
  }

  private input(path: EditorPath, label: string, kind: InputKind = "text",
      choices: Choice[] = [], placeholder = "", keepEmpty = false): TemplateResult {
    const value = this.value(path);
    const onChange = (event: Event) => {
      const input = event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      if ((kind === "boolean" || kind === "select") && typeof value === "string" && /\{\{|\{%|\{#/.test(value)) {
      return html`<div class="field"><label>${label} (template)
        <input .value=${value} @change=${(event: Event) => this.updateConfigValue(path, (event.target as HTMLInputElement).value || undefined)}>
        </label><button type="button" @click=${() => this.updateConfigValue(path, kind === "boolean" ? false : undefined)}>Use fixed value</button></div>`;
    }
    if (kind === "boolean") {
        this.updateConfigValue(path, (input as HTMLInputElement).checked);
      } else if (kind === "json") {
        try {
          const parsed = input.value.trim() ? JSON.parse(input.value) : undefined;
          if (parsed !== undefined && (!parsed || typeof parsed !== "object" || Array.isArray(parsed))) throw Error();
          input.setCustomValidity("");
          this.updateConfigValue(path, parsed);
        } catch {
          input.setCustomValidity("Enter a JSON object.");
          input.reportValidity();
        }
      } else {
        const text = input.value;
        this.updateConfigValue(path, kind === "number" ? parseEditorNumber(text) : text || (keepEmpty ? "" : undefined));
      }
    };
    if ((kind === "boolean" || kind === "select") && typeof value === "string" && /\{\{|\{%|\{#/.test(value)) {
      return html`<div class="field"><label>${label} (template)
        <input .value=${value} @change=${(event: Event) => this.updateConfigValue(path, (event.target as HTMLInputElement).value || undefined)}>
        </label><button type="button" @click=${() => this.updateConfigValue(path, kind === "boolean" ? false : undefined)}>Use fixed value</button></div>`;
    }
    if (kind === "boolean") {
      const templatable = ["bold", "italic"].includes(String(path[path.length - 1]));
      return html`<div class="field"><label class="check"><input type="checkbox" .checked=${value === true || (value === undefined && path[0] === "show_state")}
        @change=${onChange}> <span>${label}</span></label>
        ${templatable ? html`<button type="button" @click=${() => this.updateConfigValue(path, "{{ true }}")}>Use template</button>` : ""}</div>`;
    }
    if (kind === "select") {
      const templatable = ["align", "direction"].includes(String(path[path.length - 1]));
      return html`<label>${label}<select @change=${(event: Event) => {
        const selected = (event.target as HTMLSelectElement).value;
        if (selected === "__template") this.updateConfigValue(path, "{{ 'left' }}");
        else onChange(event);
      }}>
        ${choices.map(([id, title]) => html`<option value=${id} ?selected=${String(value ?? "") === id}>${title}</option>`)}
        ${templatable ? html`<option value="__template">Use template…</option>` : ""}
      </select></label>`;
    }
    if (kind === "entity" && customElements.get("ha-entity-picker")) {
      return html`<div class="field"><span>${label}</span>
        <ha-entity-picker .hass=${this.hass} .value=${value ?? ""} .allowCustomEntity=${true}
          @value-changed=${(event: CustomEvent) => this.updateConfigValue(path, event.detail.value || (keepEmpty ? "" : undefined))}>
        </ha-entity-picker></div>`;
    }
    if (kind === "json" || kind === "template") {
      const content = kind === "json" && value !== undefined ? JSON.stringify(value, null, 2) : value ?? "";
      return html`<label>${label}<textarea .value=${content} placeholder=${placeholder}
        spellcheck="false" @change=${onChange}></textarea></label>`;
    }
    const colorField = kind === "text" && (String(path[path.length - 1]).endsWith("_color") || String(path[path.length - 1]).endsWith("background"));
    return html`<div class="field"><label>${label}
      <span class="input-row">${colorField ? html`<input type="color" aria-label=${label + " picker"}
        .value=${typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : "#03a9f4"}
        @change=${onChange}>` : ""}
      <input .value=${String(value ?? "")} placeholder=${placeholder}
        list=${kind === "entity" ? "entities" : ""} @change=${onChange}></span></label></div>`;
  }

  private source(path: EditorPath) {
    const item = this.value(path) ?? {};
    const mode = sourceMode(item);
    const changeMode = (event: Event) => {
      const next = (event.target as HTMLSelectElement).value as "text" | "entity" | "template";
      this.updateConfigValue(path, changeSource(item, next, this.config?.entity ?? ""));
    };
    return html`<div class="grid">
      <label>Value source<select @change=${changeMode}>
        ${([["text", "Static text"], ["entity", "Entity state or attribute"], ["template", "HA template"]] as Choice[])
          .map(([id, title]) => html`<option value=${id} ?selected=${mode === id}>${title}</option>`)}
      </select></label>
      ${this.input([...path, mode], mode === "entity" ? "Entity" : mode === "template" ? "Jinja template" : "Text",
        mode === "entity" ? "entity" : mode === "template" ? "template" : "text", [], mode === "template" ? "{{ states('sensor.example') }}" : "", true)}
      ${mode === "entity" ? this.input([...path, "attribute"], "Attribute (blank for state)") : ""}
    </div>`;
  }

  private stylesFor(path: EditorPath, alignment = true) {
    const hasOverrides = ["align", "bold", "italic", "font_size", "text_color", "background_color", "icon_color"]
      .some(key => this.value([...path, key + "_conditions"])?.length);
    return html`<div class="grid">
      ${alignment ? this.input([...path, "align"], "Alignment", "select", [["", "Default"], ["left", "Left"], ["center", "Center"], ["right", "Right"]]) : ""}
      ${this.input([...path, "font_family"], "Font family", "text", [], "e.g. Georgia, serif")}
      ${this.input([...path, "font_size"], "Font size", "number", [], "e.g. 16 or 1.2rem")}
      ${this.input([...path, "text_color"], "Text color", "text", [], "CSS color or Jinja")}
      ${this.input([...path, "background_color"], "Background", "text", [], "CSS color or Jinja")}
      ${this.input([...path, "icon_color"], "Icon color", "text", [], "CSS color or Jinja")}
      ${this.input([...path, "bold"], "Bold", "boolean")}
      ${this.input([...path, "italic"], "Italic", "boolean")}
    </div>${hasOverrides ? html`<p>Conditional style overrides are active. Edit their rules in YAML.</p>` : ""}`;
  }

  private iconField(path: EditorPath) {
    const icon = this.value(path);
    const key = icon && typeof icon === "object" ? (icon.template !== undefined ? "template" : icon.name !== undefined ? "name" : "value") : undefined;
    return html`<div class="grid">
      ${this.input(key ? [...path, key] : path, "Icon (MDI, entity or template)", "text", [], "mdi:weather-sunny")}
      ${key ? this.input([...path, "icon_color"], "Icon color") : ""}
    </div>`;
  }

  private visibility(path: EditorPath) {
    const conditions: any[] = this.value(path) ?? [];
    const add = () => this.updateConfigValue(path, [...conditions, { condition: "state", entity_id: this.config?.entity ?? "", state: "on" }]);
    return html`<details class="sub"><summary>Visibility</summary>
      <p>All conditions must pass. Leave empty to always show.</p>
      ${conditions.map((condition, index) => {
        const item = [...path, index];
        const kind = condition.condition;
        const switchKind = (event: Event) => {
          const next = (event.target as HTMLSelectElement).value;
          this.updateConfigValue(item, next === "template" ? { condition: next, value_template: "{{ true }}" }
            : next === "user" ? { condition: next, users: [] }
            : next === "numeric_state" ? { condition: next, entity_id: this.config?.entity ?? "", above: 0 }
            : { condition: next, entity_id: this.config?.entity ?? "", state: "on" });
        };
        const supported = ["state", "numeric_state", "template", "user"].includes(kind);
        const idKey = condition.entity_id !== undefined ? "entity_id" : condition.entity !== undefined ? "entity" : "entity_id";
        return html`<div class="box">
          <div class="bar"><strong>Condition ${index + 1}</strong>
            <button type="button" @click=${() => this.updateConfigValue(path, conditions.filter((_, i) => i !== index))}>Remove</button></div>
          ${supported ? html`
            <label>Condition type<select @change=${switchKind}>
              ${([["state", "State"], ["numeric_state", "Numeric state"], ["template", "Template"], ["user", "User"]] as Choice[])
                .map(([id, title]) => html`<option value=${id} ?selected=${kind === id}>${title}</option>`)}
            </select></label>
            ${kind === "state" || kind === "numeric_state" ? html`
              ${Array.isArray(condition[idKey]) ? html`<p>Multiple entities are preserved. Edit them in YAML.</p>`
                : this.input([...item, idKey], "Entity", "entity")}
              ${this.input([...item, "attribute"], "Attribute (optional)")}
              ${kind === "state" ? html`
                ${this.conditionStates(item, "state", "State matches", condition.state)}
                ${this.conditionStates(item, "state_not", "State does not match", condition.state_not)}`
                : html`${this.input([...item, "above"], "Above", "number")}
                  ${this.input([...item, "below"], "Below", "number")}`}
            ` : kind === "template" ? this.input([...item, "value_template"], "Jinja condition", "template")
              : this.listField([...item, "users"], "User IDs (comma separated)", condition.users)}
          ` : html`<p>Advanced logical condition. Edit its contents in YAML.</p>`}
        </div>`;
      })}
      <button type="button" @click=${add}>Add condition</button>
    </details>`;
  }

  private conditionStates(path: EditorPath, key: string, label: string, value: string | string[] | undefined) {
    return this.listField([...path, key], label, value, true);
  }

  private listField(path: EditorPath, label: string, value: unknown, single = false) {
    const text = Array.isArray(value) ? value.join(", ") : String(value ?? "");
    return html`<label>${label}<input .value=${text} placeholder="Comma-separated values"
      @change=${(event: Event) => {
        const values = (event.target as HTMLInputElement).value.split(",").map(s => s.trim()).filter(Boolean);
        this.updateConfigValue(path, values.length ? (single && values.length === 1 ? values[0] : values) : undefined);
      }}></label>`;
  }

  private pictureSection() {
    const raw = this.config?.picture;
    const picture = typeof raw === "string" ? (isEntityId(raw) ? { entity: raw } : { src: raw }) : raw;
    const mode = picture?.template !== undefined ? "template" : picture?.entity !== undefined ? "entity" : "src";
    return html`<details><summary>Picture</summary>
      <p>Optional artwork for the summary. The modern layout can use the main entity picture automatically.</p>
      <label>Picture source<select @change=${(event: Event) => {
        const selected = (event.target as HTMLSelectElement).value;
        if (!selected) { this.updateConfigValue(["picture"], undefined); return; }
        const next: any = { ...picture };
        delete next.src; delete next.entity; delete next.template;
        next[selected] = "";
        this.updateConfigValue(["picture"], next);
      }}>
        ${([["", "Automatic / none"], ["src", "Image URL or local path"], ["entity", "Entity picture"], ["template", "HA template"]] as Choice[])
          .map(([id, title]) => html`<option value=${id} ?selected=${raw ? mode === id : id === ""}>${title}</option>`)}
      </select></label>
      ${raw !== undefined ? html`
        ${this.input(["picture", mode], mode === "src" ? "Image URL" : mode === "entity" ? "Picture entity" : "Image template",
          mode === "entity" ? "entity" : mode === "template" ? "template" : "text", [], "", true)}
        <div class="grid">
          ${this.input(["picture", "attribute"], "Picture attribute", "text", [], "entity_picture")}
          ${this.input(["picture", "size"], "Portrait size", "number", [], "e.g. 5rem")}
          ${this.input(["picture", "border_width"], "Border width", "number")}
          ${this.input(["picture", "border_color"], "Border color")}
          ${this.input(["picture", "background_color"], "Picture background")}
        </div>
        ${this.visibility(["picture", "visibility"])}
      ` : ""}
    </details>`;
  }

  private rowsSection() {
    const rows = this.config?.content_items ?? [];
    const changeRows = (next: unknown[]) => this.updateConfigValue(["content_items"], next.length ? next : undefined);
    return html`<details open><summary>Summary rows</summary>
      <p>Combine text, entity values and templates in display order.</p>
      ${rows.map((row, index) => {
        const path: EditorPath = ["content_items", index];
        return html`<div class="box">
          <div class="bar"><strong>Row ${index + 1}</strong><div class="buttons">
            <button type="button" ?disabled=${index === 0} @click=${() => changeRows(moveEditorItem(rows, index, -1))}>↑</button>
            <button type="button" ?disabled=${index === rows.length - 1} @click=${() => changeRows(moveEditorItem(rows, index, 1))}>↓</button>
            <button type="button" @click=${() => changeRows(rows.filter((_, i) => i !== index))}>Remove</button>
          </div></div>
          ${this.source(path)}
          ${this.iconField([...path, "icon"])}
          <details class="sub"><summary>Text style</summary>${this.stylesFor(path)}</details>
          ${this.input([...path, "type"], "Number format", "select",
            [["", "Default"], ["number", "Rounded number"], ["percentage", "Percentage"], ["temperature", "Temperature"]])}
          ${this.input([...path, "format"], "Capitalize words", "boolean")}
          ${this.visibility([...path, "visibility"])}
        </div>`;
      })}
      <button type="button" @click=${() => changeRows([...rows, { text: "" }])}>Add row</button>
    </details>`;
  }

  private tickerSection() {
    const ticker = this.config?.ticker;
    return html`<details><summary>Status ribbon</summary>
      <label class="check"><input type="checkbox" .checked=${!!ticker}
        @change=${(event: Event) => this.updateConfigValue(["ticker"], (event.target as HTMLInputElement).checked ? { text: "" } : undefined)}>
        <span>Show ribbon</span></label>
      ${ticker ? html`
        ${this.source(["ticker"])}
        ${this.iconField(["ticker", "icon"])}
        <div class="grid">
          ${this.input(["ticker", "speed"], "Speed (pixels per second)", "number", [], "50")}
          ${this.input(["ticker", "direction"], "Direction", "select", [["", "Default"], ["left", "Left"], ["right", "Right"]])}
        </div>
        <p>Set speed to 0 for a stationary ribbon.</p>
        <details class="sub"><summary>Ribbon style</summary>
          ${this.stylesFor(["ticker"], false)}
        </details>
        ${this.visibility(["ticker", "visibility"])}
      ` : ""}
    </details>`;
  }

  private actionSection() {
    const action = this.config?.tap_action?.action ?? "";
    const dataKey = this.config?.tap_action?.data !== undefined ? "data"
      : this.config?.tap_action?.service_data !== undefined ? "service_data" : "data";
    return html`<details><summary>Tap action</summary>
      ${this.input(["tap_action", "action"], "Action", "select", [
        ["", "Default"], ["none", "None"], ["more-info", "More info"], ["toggle", "Toggle"],
        ["navigate", "Navigate"], ["url", "Open URL"], ["perform-action", "Perform action"], ["call-service", "Call service"]
      ])}
      ${action === "more-info" || action === "toggle" ? this.input(["tap_action", "entity"], "Target entity", "entity") : ""}
      ${action === "navigate" ? this.input(["tap_action", "navigation_path"], "Dashboard path") : ""}
      ${action === "url" ? this.input(["tap_action", "url_path"], "URL") : ""}
      ${action === "perform-action" || action === "call-service" ? html`
        ${this.input(["tap_action", action === "perform-action" || this.config?.tap_action?.perform_action ? "perform_action" : "service"], "Service", "text", [], "light.turn_on")}
        ${this.input(["tap_action", dataKey], "Service data (JSON)", "json", [], '{"brightness": 100}')}
        ${this.input(["tap_action", "target"], "Target (JSON)", "json", [], '{"entity_id":"light.example"}')}
      ` : ""}
    </details>`;
  }

  protected render() {
    if (!this.config) return html``;
    const entities = Object.keys(this.hass?.states ?? {}).sort();
    return html`
      <datalist id="entities">${entities.map(id => html`<option value=${id}></option>`)}</datalist>
      <details open><summary>Card summary</summary>
        <div class="grid">
          ${this.input(["entity"], "Main entity (optional)", "entity")}
          ${this.input(["name"], "Display name", "text", [], "Use entity name")}
          ${this.input(["layout"], "Layout", "select", [["", "Automatic"], ["modern", "Modern"], ["classic", "Classic"],
            ["hero", "Hero"], ["centered", "Centered"], ["compact", "Compact"]])}
          ${this.input(["card_size"], "Card size", "select", [["", "Automatic"], ["square", "Square"], ["wide", "Wide"], ["large", "Large"]])}
          ${this.input(["background_color"], "Card background", "text", [], "CSS color or Jinja")}
          ${this.input(["icon"], "Fallback icon", "text", [], "mdi:account")}
          ${this.input(["show_state"], "Show state in modern layout", "boolean")}
        </div>
      </details>
      ${this.pictureSection()}
      ${this.rowsSection()}
      <details><summary>Default row style</summary>
        <p>Individual rows can override these settings.</p>
        ${this.input(["default", "entity"], "Default row entity", "entity")}
        ${this.stylesFor(["default"])}
      </details>
      ${this.tickerSection()}
      ${this.actionSection()}
      <p>Colors, text and many style values accept HA Jinja. Advanced condition lists and legacy settings are preserved when editing. Use the YAML editor for those fields.</p>
    `;
  }

  static styles = css`
    :host { display: grid; gap: 12px; color: var(--primary-text-color); }
    details { border: 1px solid var(--divider-color, #8886); border-radius: 12px; padding: 12px; min-width: 0; }
    summary { cursor: pointer; font-weight: 600; }
    details[open] > summary { margin-bottom: 12px; }
    details > :not(summary) { margin-top: 10px; }
    .sub { border: 0; border-radius: 0; padding: 5px 0; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr)); gap: 12px; }
    label, .field { display: grid; gap: 5px; font-size: .9rem; min-width: 0; }
    input:not([type="checkbox"]), select, textarea {
      box-sizing: border-box; width: 100%; min-width: 0; padding: 10px;
      border: 1px solid var(--divider-color, #888); border-radius: 8px;
      background: var(--card-background-color, transparent); color: var(--primary-text-color); font: inherit;
    }
    textarea { min-height: 68px; resize: vertical; font-family: monospace; }
    .input-row { display: flex; gap: 6px; align-items: center; min-width: 0; }
    input[type="color"] { width: 38px; height: 38px; padding: 2px; flex: none; cursor: pointer; }
    .field > button { justify-self: start; font-size: .8rem; }
    .check, .bar, .buttons { display: flex; align-items: center; gap: 8px; }
    .bar { justify-content: space-between; flex-wrap: wrap; }
    .box { display: grid; gap: 10px; padding: 12px; margin: 10px 0; border-radius: 10px;
      background: var(--secondary-background-color, #8881); }
    button { cursor: pointer; font: inherit; color: var(--primary-color); background: transparent;
      border: 1px solid var(--divider-color, #8886); border-radius: 8px; padding: 7px 10px; }
    button:disabled { opacity: .4; cursor: default; }
    p { color: var(--secondary-text-color); font-size: .85rem; margin: 4px 0; }
  `;
}

if (!customElements.get("dynamic-entity-card-editor")) {
  customElements.define("dynamic-entity-card-editor", DynamicEntityCardEditor);
}
if (!customElements.get("ha-person-card-editor")) {
  customElements.define("ha-person-card-editor", class extends DynamicEntityCardEditor {});
}
