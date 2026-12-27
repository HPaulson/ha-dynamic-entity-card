import { ColorCondition } from '../types';
import { checkConditionMatch, getEntityValue } from '../utils/condition-utils';

export function getConditionalColor(
  staticColor: string | undefined,
  colorConditions: ColorCondition[] | undefined,
  defaultEntity: string | undefined,
  hass: any
): string | undefined {
  if (!colorConditions || colorConditions.length === 0) {
    return staticColor;
  }

  for (const condition of colorConditions) {
    const entityId = condition.entity || defaultEntity;
    const value = getEntityValue(entityId, condition.attribute, hass);

    if (value !== undefined && checkConditionMatch(condition, value)) {
      return condition.color;
    }
  }

  return staticColor;
}
