import { DynamicEntityCardConfig } from "../types";
import { isEntityId } from "../utils/entity-utils";

export type EditorPath = Array<string | number>;

export function readEditorValue(config: unknown, path: EditorPath): any {
  if (path[0] === "picture" && path.length === 2 && typeof config === "object" && config) {
    const picture = (config as DynamicEntityCardConfig).picture;
    if (typeof picture === "string") {
      if (path[1] === "src" && !isEntityId(picture)) return picture;
      if (path[1] === "entity" && isEntityId(picture)) return picture;
    }
  }
  return path.reduce<any>((value, key) => value?.[key], config);
}

/** Copy only the changed branch. Unknown YAML fields survive every editor operation. */
export function setEditorValue(config: DynamicEntityCardConfig, path: EditorPath, value: unknown): DynamicEntityCardConfig {
  if (!path.length) return config;
  const base: DynamicEntityCardConfig = { ...config };
  if (path[0] === "picture" && path.length > 1 && typeof base.picture === "string") {
    base.picture = isEntityId(base.picture) ? { entity: base.picture } : { src: base.picture };
  }
  function replace(current: any, depth: number): any {
    const key = path[depth];
    const next: any = Array.isArray(current) ? [...current] :
      current && typeof current === "object" ? { ...current } : typeof key === "number" ? [] : {};
    if (depth === path.length - 1) {
      if (value === undefined) {
        if (Array.isArray(next) && typeof key === "number") next.splice(key, 1);
        else delete next[key];
      } else next[key] = value;
    } else next[key] = replace(next[key], depth + 1);
    return next;
  }
  return replace(base, 0);
}

export function sourceMode(value: any): "text" | "entity" | "template" {
  if (value?.template !== undefined) return "template";
  if (value?.text !== undefined) return "text";
  if (value?.entity !== undefined) return "entity";
  return "text";
}

export function changeSource(value: any, mode: "text" | "entity" | "template", entity = ""): any {
  const next = { ...value };
  delete next.text;
  delete next.entity;
  delete next.template;
  delete next.attribute;
  next[mode] = mode === "entity" ? entity : "";
  return next;
}

export function parseEditorNumber(value: string): number | string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return /^-?\d+(\.\d+)?$/.test(trimmed) ? Number(trimmed) : trimmed;
}

export function moveEditorItem<T>(items: T[], index: number, offset: number): T[] {
  const next = [...items], target = index + offset;
  if (index < 0 || index >= next.length || target < 0 || target >= next.length) return next;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}
