import { ContentItem } from "../types";
import { getValue } from "../utils/entity-utils";
import { formatValue } from "../utils/formatting-utils";

export function getContentValue(item: ContentItem, hass: any): string | undefined {
  if (item.text) {
    return item.text;
  }
  if (item.entity) {
    const attribute = item.attribute || "state";
    const rawValue = getValue(item.entity, attribute, hass);
    if (!rawValue) return undefined;

    return formatValue(rawValue, item.type, item.format);
  }
  return undefined;
}
