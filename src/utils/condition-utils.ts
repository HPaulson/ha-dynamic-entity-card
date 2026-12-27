export function checkConditionMatch(
  condition: { above?: number; below?: number; equals?: number | string },
  value: unknown
): boolean {
  if (value === undefined || value === null) return false;
  const numeric = (input: unknown) => String(input).trim() === "" ? NaN : Number(input);
  if (condition.equals !== undefined) {
    const left = numeric(value), right = numeric(condition.equals);
    const equal = Number.isFinite(left) && Number.isFinite(right)
      ? left === right : String(value).toLowerCase() === String(condition.equals).toLowerCase();
    if (!equal) return false;
  }
  if (condition.above !== undefined || condition.below !== undefined) {
    const number = numeric(value);
    if (!Number.isFinite(number)) return false;
    if (condition.above !== undefined && number <= condition.above) return false;
    if (condition.below !== undefined && number >= condition.below) return false;
  }
  return true;
}

export function getEntityValue(entityId: string | undefined, attribute: string | undefined, hass: any): any {
  const entity = entityId ? hass?.states?.[entityId] : undefined;
  return attribute ? entity?.attributes?.[attribute] : entity?.state;
}
