import { ColorCondition, AlignCondition, BoldCondition, ItalicCondition, FontSizeCondition, PictureCondition, BaseConditional } from './conditions';

export interface PictureConfig extends BaseConditional {
  template?: string;
  src?: string;
  entity?: string;
  attribute?: string;
  background_color?: string;
  background_color_conditions?: ColorCondition[];
  size?: string | number;
  border_width?: string | number;
  border_color?: string;
  border_color_conditions?: ColorCondition[];
  picture_conditions?: PictureCondition[];
}

export interface DefaultConfig {
  entity?: string;
  align?: "left" | "center" | "right";
  align_conditions?: AlignCondition[];
  bold?: boolean;
  bold_conditions?: BoldCondition[];
  italic?: boolean;
  italic_conditions?: ItalicCondition[];
  font_family?: string;
  font_size?: string | number;
  font_size_conditions?: FontSizeCondition[];
  text_color?: string;
  text_color_conditions?: ColorCondition[];
  background_color?: string;
  background_color_conditions?: ColorCondition[];
  icon_color?: string;
  icon_color_conditions?: ColorCondition[];
}

export interface IconConfig {
  value?: string;
  name?: string;
  template?: string;
  icon_color?: string;
  icon_color_conditions?: ColorCondition[];
}

export interface ContentItem extends BaseConditional {
  text?: string;
  template?: string;
  entity?: string;
  attribute?: string;
  icon?: string | IconConfig;
  icon_color?: string;
  icon_color_conditions?: ColorCondition[];
  background_color?: string;
  background_color_conditions?: ColorCondition[];
  type?: "percentage" | "temperature" | "number";
  format?: boolean;
  align?: "left" | "center" | "right";
  align_conditions?: AlignCondition[];
  bold?: boolean;
  bold_conditions?: BoldCondition[];
  italic?: boolean;
  italic_conditions?: ItalicCondition[];
  font_family?: string;
  font_size?: number | string;
  font_size_conditions?: FontSizeCondition[];
  text_color?: string;
  text_color_conditions?: ColorCondition[];
}

export interface BorderConfig extends BaseConditional {
  /** Legacy portrait diameter. Prefer picture.size. */
  width?: string | number;
  thickness?: string | number;
  entity?: string;
  color?: string;
  color_conditions?: ColorCondition[];
}

export interface TickerConfig extends BaseConditional {
  text?: string;
  template?: string;
  entity?: string;
  attribute?: string;
  icon?: string | IconConfig;
  icon_color?: string;
  icon_color_conditions?: ColorCondition[];
  bold?: boolean;
  bold_conditions?: BoldCondition[];
  italic?: boolean;
  italic_conditions?: ItalicCondition[];
  font_family?: string;
  font_size?: number | string;
  font_size_conditions?: FontSizeCondition[];
  text_color?: string;
  text_color_conditions?: ColorCondition[];
  background_color?: string;
  background_color_conditions?: ColorCondition[];
  speed?: number;
  direction?: "left" | "right";
}

export interface CardActionConfig {
  action: "none" | "more-info" | "toggle" | "navigate" | "url" | "perform-action" | "call-service";
  entity?: string;
  navigation_path?: string;
  url_path?: string;
  perform_action?: string;
  service?: string;
  data?: Record<string, unknown>;
  service_data?: Record<string, unknown>;
  target?: Record<string, unknown>;
}

export interface DynamicEntityCardConfig {
  entity?: string;
  picture?: string | PictureConfig;
  picture_background?: string;
  picture_background_conditions?: ColorCondition[];
  background_color?: string;
  background_color_conditions?: ColorCondition[];
  card_background?: string;
  card_background_conditions?: ColorCondition[];
  border?: BorderConfig;
  border_color?: string;
  card_size?: "square" | "wide" | "large";
  layout?: "modern" | "classic" | "hero" | "centered" | "compact";
  show_state?: boolean;
  name?: string;
  icon?: string;
  default?: DefaultConfig;
  content_items?: ContentItem[];
  ticker?: TickerConfig;
  tap_action?: CardActionConfig;
}

/** @deprecated Use DynamicEntityCardConfig. */
export type HaPersonCardConfig = DynamicEntityCardConfig;
