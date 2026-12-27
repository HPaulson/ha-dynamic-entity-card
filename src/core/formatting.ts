import { BoldCondition, AlignCondition, ItalicCondition, FontSizeCondition } from '../types';
import { checkConditionMatch, getEntityValue } from '../utils/condition-utils';

export function getConditionalBold(
  staticBold: boolean | undefined,
  boldConditions: BoldCondition[] | undefined,
  defaultEntity: string | undefined,
  hass: any
): boolean {
  if (!boldConditions || boldConditions.length === 0) {
    return staticBold ?? false;
  }

  for (const condition of boldConditions) {
    const entityId = condition.entity || defaultEntity;
    const value = getEntityValue(entityId, condition.attribute, hass);

    if (value !== undefined && checkConditionMatch(condition, value)) {
      return condition.bold;
    }
  }

  return staticBold ?? false;
}

export function getConditionalAlign(
  staticAlign: "left" | "center" | "right" | undefined,
  alignConditions: AlignCondition[] | undefined,
  defaultEntity: string | undefined,
  hass: any
): "left" | "center" | "right" {
  if (!alignConditions || alignConditions.length === 0) {
    return staticAlign ?? "left";
  }

  for (const condition of alignConditions) {
    const entityId = condition.entity || defaultEntity;
    const value = getEntityValue(entityId, condition.attribute, hass);

    if (value !== undefined && checkConditionMatch(condition, value)) {
      return condition.align;
    }
  }

  return staticAlign ?? "left";
}

export function getConditionalItalic(
  staticItalic: boolean | undefined,
  italicConditions: ItalicCondition[] | undefined,
  defaultEntity: string | undefined,
  hass: any
): boolean {
  if (!italicConditions || italicConditions.length === 0) {
    return staticItalic ?? false;
  }

  for (const condition of italicConditions) {
    const entityId = condition.entity || defaultEntity;
    const value = getEntityValue(entityId, condition.attribute, hass);

    if (value !== undefined && checkConditionMatch(condition, value)) {
      return condition.italic;
    }
  }

  return staticItalic ?? false;
}

function normalizeFontSize(fontSize: number | string | undefined): string | undefined {
  if (fontSize === undefined) return undefined;
  if (typeof fontSize === 'number') {
    return `${fontSize}pt`;
  }
  return fontSize;
}

export function getConditionalFontSize(
  staticFontSize: number | string | undefined,
  fontSizeConditions: FontSizeCondition[] | undefined,
  defaultEntity: string | undefined,
  hass: any
): string | undefined {
  if (!fontSizeConditions || fontSizeConditions.length === 0) {
    return normalizeFontSize(staticFontSize);
  }

  for (const condition of fontSizeConditions) {
    const entityId = condition.entity || defaultEntity;
    const value = getEntityValue(entityId, condition.attribute, hass);

    if (value !== undefined && checkConditionMatch(condition, value)) {
      return normalizeFontSize(condition.font_size);
    }
  }

  return normalizeFontSize(staticFontSize);
}
