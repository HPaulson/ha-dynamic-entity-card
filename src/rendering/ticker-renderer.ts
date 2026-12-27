import { TickerConfig } from "../types";
import { getValue } from "../utils/entity-utils";

export function getTickerValue(ticker: TickerConfig, hass: any): string | undefined {
  if (ticker.text) {
    return ticker.text;
  }
  if (ticker.entity) {
    const attribute = ticker.attribute || "state";
    return getValue(ticker.entity, attribute, hass);
  }
  return undefined;
}
