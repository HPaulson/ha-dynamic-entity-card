import { BaseConditional, VisibilityCondition } from "../types";

type Templates = { getCached(template?: string): string | undefined };

function templateTruthy(value: string | undefined): boolean {
  return value !== undefined && ["true", "1", "yes", "on"].includes(value.trim().toLowerCase());
}

function matches(value: unknown, states: string | string[]): boolean {
  const options = Array.isArray(states) ? states : [states];
  return options.some(state => String(value).toLowerCase() === String(state).toLowerCase());
}

function checkVisibility(condition: VisibilityCondition, hass: any, templates?: Templates): boolean {
  switch (condition.condition) {
    case "and":
    case "or":
    case "not": {
      if (!Array.isArray(condition.conditions)) return false;
      const results = condition.conditions.map(child => checkVisibility(child, hass, templates));
      if (condition.condition === "and") return results.every(Boolean);
      if (condition.condition === "or") return results.some(Boolean);
      return !results.some(Boolean);
    }
    case "template":
      return templateTruthy(templates?.getCached(condition.value_template));
    case "user":
      return !!hass?.user?.id && Array.isArray(condition.users) && condition.users.includes(hass.user.id);
    case "state":
    case "numeric_state": {
      const ids = condition.entity_id ?? condition.entity;
      const entities = Array.isArray(ids) ? ids : ids ? [ids] : [];
      const resolve = (value: string | number) => typeof value === "string" && hass?.states?.[value]
        ? hass.states[value].state : value;
      return entities.length > 0 && entities.every(id => {
        const entity = hass?.states?.[id];
        const value = condition.attribute ? entity?.attributes?.[condition.attribute] : entity?.state;
        if (value === undefined || value === null) return false;
        if (condition.condition === "state") {
          const resolved = (states: string | string[]) => Array.isArray(states) ? states.map(s => String(resolve(s))) : String(resolve(states));
          if (condition.state !== undefined && !matches(value, resolved(condition.state))) return false;
          if (condition.state_not !== undefined && matches(value, resolved(condition.state_not))) return false;
          return condition.state !== undefined || condition.state_not !== undefined;
        }
        const bound = (limit: number | string | undefined) => limit === undefined ? undefined : Number(resolve(limit));
        return withinBounds(value, bound(condition.above), bound(condition.below));
      });
    }
    default:
      return false;
  }
}

function withinBounds(value: unknown, above?: number, below?: number): boolean {
  if (above === undefined && below === undefined) return false;
  if (String(value).trim() === "") return false;
  const number = Number(value);
  return Number.isFinite(number) &&
    (above === undefined || number > above) && (below === undefined || number < below);
}

export function checkCondition(item: BaseConditional, hass: any, templates?: Templates): boolean {
  if (item.visibility !== undefined &&
      (!Array.isArray(item.visibility) || !item.visibility.every(condition => checkVisibility(condition, hass, templates)))) return false;
  // Preserve the historical template override for existing configurations.
  if (item.condition_template) return templateTruthy(templates?.getCached(item.condition_template));
  if (!item.condition_entity) return true;
  const entity = hass?.states?.[item.condition_entity];
  const value = item.condition_attribute ? entity?.attributes?.[item.condition_attribute] : entity?.state;
  if (value === undefined || value === null) return false;
  if ((item.condition_above !== undefined || item.condition_below !== undefined) &&
      !withinBounds(value, item.condition_above, item.condition_below)) return false;
  if (item.condition_state !== undefined && !matches(value, item.condition_state)) return false;
  if (item.condition_not_state !== undefined && matches(value, item.condition_not_state)) return false;
  return true;
}
