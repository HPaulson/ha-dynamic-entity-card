import { collectInlineTemplates } from "../core/inline-templates";
import { DynamicEntityCardConfig, VisibilityCondition } from "../types";

type Connection = {
  subscribeMessage?: (handler: (message: any) => void, message: any) => Promise<() => void>;
  sendMessagePromise?: (message: any) => Promise<any>;
};

/** Owns the subscriptions for one card. Results remain live until stopped. */
export class TemplateRenderer {
  private cache = new Map<string, string>();
  private subscriptions: Array<() => void> = [];
  private generation = 0;

  getCached(template?: string): string | undefined {
    return template ? this.cache.get(template) : undefined;
  }

  stop() {
    this.generation++;
    for (const unsubscribe of this.subscriptions.splice(0)) {
      try { unsubscribe(); } catch (error) { console.warn("[dynamic-entity-card] Unsubscribe failed", error); }
    }
    this.cache.clear();
  }

  start(config: DynamicEntityCardConfig, connection: Connection | undefined, changed: () => void) {
    this.stop();
    if (!connection) return;
    const generation = this.generation;
    const templates = new Set<string>();
    collectInlineTemplates(config, template => templates.add(template));
    const collectVisibility = (conditions: VisibilityCondition[] = []) => {
      for (const condition of conditions) {
        if (condition.condition === "template") templates.add(condition.value_template);
        if ("conditions" in condition) collectVisibility(condition.conditions);
      }
    };
    const picture = typeof config.picture === "object" ? config.picture : undefined;
    for (const item of [...(config.content_items ?? []), ...(config.ticker ? [config.ticker] : []),
      ...(picture ? [picture] : []), ...(config.border ? [config.border] : [])]) {
      collectVisibility(item.visibility);
      if (item.condition_template) templates.add(item.condition_template);
    }
    for (const item of [...(config.content_items ?? []), ...(config.ticker ? [config.ticker] : [])]) {
      if (item.template) templates.add(item.template);
      if (item.condition_template) templates.add(item.condition_template);
      if (typeof item.icon === "object" && item.icon.template) templates.add(item.icon.template);
    }
    if (typeof config.picture === "object" && config.picture.template) templates.add(config.picture.template);
    if (typeof config.picture === "object") {
      for (const condition of config.picture.picture_conditions ?? []) {
        if (condition.template) templates.add(condition.template);
      }
    }
    for (const template of templates) {
      const update = (result: unknown) => {
        if (generation !== this.generation || result === undefined || result === null) return;
        const value = String(result).trim();
        if (this.cache.get(template) !== value) {
          this.cache.set(template, value);
          changed();
        }
      };
      const message = { type: "render_template", template, variables: {}, strict: false };
      if (connection.subscribeMessage) {
        connection.subscribeMessage(event => update(event?.result), message).then(unsubscribe => {
          if (generation !== this.generation) unsubscribe();
          else this.subscriptions.push(unsubscribe);
        }).catch(error => console.warn("[dynamic-entity-card] Template subscription failed", error));
      } else if (connection.sendMessagePromise) {
        connection.sendMessagePromise(message).then(result => update(result?.result ?? result))
          .catch(error => console.warn("[dynamic-entity-card] Template rendering failed", error));
      }
    }
  }
}
