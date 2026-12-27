import { html, TemplateResult } from "lit";
import { DynamicEntityCardConfig } from "../types";
import { TemplateRenderer } from "./template-renderer";
import { getValue } from "../utils/entity-utils";
import { getBorderColor, getPictureSource, shouldShowPicture, shouldShowBorder, getPictureBackground } from "../rendering/card-renderer";

interface PictureRenderContext {
  config: DynamicEntityCardConfig;
  hass: any;
  templates: TemplateRenderer;
}

export function renderPictureSection({ config, hass, templates }: PictureRenderContext): TemplateResult | "" {
  const pictureSource = getPictureSource(config, hass, templates);
  const pictureAttribute = (typeof config.picture === "object" ? config.picture.attribute : undefined) || "entity_picture";
  const showPicture = shouldShowPicture(config, hass, templates);
  const picture = showPicture
    ? getValue(pictureSource, pictureAttribute, hass)
    : undefined;

  if (!picture) return "";

  const pictureBackground = getPictureBackground(config, hass);
  const showBorder = shouldShowBorder(config, hass, templates);
  const borderColor = showBorder ? getBorderColor(config, hass) : undefined;

  const pictureConfig = typeof config.picture === "object" ? config.picture : undefined;
  const cssLength = (value: number | string | undefined) =>
    typeof value === "number" ? `${value}px` : value;
  const size = cssLength(pictureConfig?.size ?? config.border?.width);
  const thickness = cssLength(pictureConfig?.border_width ?? config.border?.thickness);
  const styles = [
    pictureBackground ? `background-color: ${pictureBackground}` : "",
    size ? `--_picture-size: ${size}` : "",
    thickness ? `--_picture-border-width: ${thickness}` : ""
  ].filter(Boolean).join(";");
  return html`
    <div class="picture-wrap" style="${styles}">
      <img
        src="${picture}"
        alt="Card artwork"
        style="${borderColor ? `border: var(--_picture-border-width, 2px) solid ${borderColor}` : ""}"
      />
    </div>
  `;
}
