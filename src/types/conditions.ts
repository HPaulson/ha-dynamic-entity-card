export interface ColorCondition {
  color: string;
  above?: number;
  below?: number;
  equals?: number | string;
  entity?: string;
  attribute?: string;
}

export interface BoldCondition {
  bold: boolean;
  above?: number;
  below?: number;
  equals?: number | string;
  entity?: string;
  attribute?: string;
}

export interface AlignCondition {
  align: "left" | "center" | "right";
  above?: number;
  below?: number;
  equals?: number | string;
  entity?: string;
  attribute?: string;
}

export interface ItalicCondition {
  italic: boolean;
  above?: number;
  below?: number;
  equals?: number | string;
  entity?: string;
  attribute?: string;
}

export interface FontSizeCondition {
  font_size: number | string;
  above?: number;
  below?: number;
  equals?: number | string;
  entity?: string;
  attribute?: string;
}

export interface PictureCondition {
  src?: string;
  above?: number;
  below?: number;
  equals?: number | string;
  entity?: string;
  attribute?: string;
  template?: string;
}

/** Home Assistant-style visibility conditions. Lists are combined with AND. */
export type VisibilityCondition =
  | { condition: "state"; entity_id?: string | string[]; entity?: string | string[]; attribute?: string; state?: string | string[]; state_not?: string | string[] }
  | { condition: "numeric_state"; entity_id?: string | string[]; entity?: string | string[]; attribute?: string; above?: number | string; below?: number | string }
  | { condition: "and" | "or" | "not"; conditions: VisibilityCondition[] }
  | { condition: "template"; value_template: string }
  | { condition: "user"; users: string[] };

export interface BaseConditional {
  visibility?: VisibilityCondition[];
  condition_entity?: string;
  condition_attribute?: string;
  condition_state?: string | string[];
  condition_not_state?: string | string[];
  condition_above?: number;
  condition_below?: number;
  condition_template?: string;
}
