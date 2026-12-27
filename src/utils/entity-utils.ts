export function isEntityId(value: string): boolean {
  return /^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/.test(value);
}

export function getValue(
  fieldValue: string | undefined,
  entityAttribute: string,
  hass: any
): string | undefined {
  if (!fieldValue) return undefined;
  if (!isEntityId(fieldValue)) return fieldValue;
  const entity = hass?.states?.[fieldValue];
  if (!entity) return undefined;
  if (entityAttribute === "state") return entity.state;
  if (entityAttribute === "friendly_name") return entity.attributes?.friendly_name ?? entity.entity_id;
  const value = entity.attributes?.[entityAttribute];
  return value === undefined || value === null ? undefined : String(value);
}
