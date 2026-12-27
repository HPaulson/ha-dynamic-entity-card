import { DynamicEntityCardConfig } from '../types';
import { TemplateRenderer } from '../card/template-renderer';
import { checkCondition } from '../core/conditions';
import { getConditionalColor } from '../core/colors';
import { checkConditionMatch, getEntityValue } from '../utils/condition-utils';

export function getBorderColor(config: DynamicEntityCardConfig, hass: any): string | undefined {
  const entity = (typeof config.picture === "object" ? config.picture.entity : undefined) || config.border?.entity || config.entity || config.default?.entity;
  const picture = typeof config.picture === "object" ? config.picture : undefined;
  const staticColor = picture?.border_color ?? config.border?.color ?? config.border_color;
  const colorConditions = picture?.border_color_conditions ?? config.border?.color_conditions;

  if (colorConditions && colorConditions.length > 0) {
    for (const condition of colorConditions) {
      const value = getEntityValue(condition.entity ?? entity, condition.attribute, hass);

      if (value !== undefined && checkConditionMatch(condition, value)) {
        return condition.color;
      }
    }
  }

  return staticColor;
}

export function getPictureSource(config: DynamicEntityCardConfig, hass: any, templates?: TemplateRenderer): string | undefined {
  const pictureConfig = typeof config.picture === 'object' ? config.picture : undefined;

  // Check picture_conditions first
  if (pictureConfig?.picture_conditions && pictureConfig.picture_conditions.length > 0) {
    const entity = pictureConfig?.entity || config.entity || config.default?.entity;
    for (const condition of pictureConfig.picture_conditions) {
      const checkEntity = condition.entity || entity;

      if (checkEntity) {
        const value = getEntityValue(checkEntity, condition.attribute, hass);

        if (value !== undefined && checkConditionMatch(condition, value)) {
          return condition.template ? templates?.getCached(condition.template) : condition.src;
        }
      }
    }
  }

  return (pictureConfig?.template ? templates?.getCached(pictureConfig.template) : undefined) ??
    pictureConfig?.src ??
    pictureConfig?.entity ??
    (typeof config.picture === 'string' ? config.picture : undefined) ??
    config.entity ??
    config.default?.entity;
}

export function shouldShowPicture(config: DynamicEntityCardConfig, hass: any, templates?: TemplateRenderer): boolean {
  const pictureConfig = typeof config.picture === 'object' ? config.picture : undefined;
  return pictureConfig ? checkCondition(pictureConfig, hass, templates) : true;
}

export function shouldShowBorder(config: DynamicEntityCardConfig, hass: any, templates?: TemplateRenderer): boolean {
  return config.border ? checkCondition(config.border, hass, templates) : true;
}

export function getCardBackground(config: DynamicEntityCardConfig, hass: any): string | undefined {
  return getConditionalColor(
    config.background_color ?? config.card_background,
    config.background_color_conditions ?? config.card_background_conditions,
    config.border?.entity || config.entity || config.default?.entity,
    hass
  );
}

export function getPictureBackground(config: DynamicEntityCardConfig, hass: any): string | undefined {
  const pictureConfig = typeof config.picture === 'object' ? config.picture : undefined;
  return getConditionalColor(
    pictureConfig?.background_color ?? config.picture_background,
    pictureConfig?.background_color_conditions ?? config.picture_background_conditions,
    pictureConfig?.entity ?? config.border?.entity ?? config.entity ?? config.default?.entity,
    hass
  );
}
