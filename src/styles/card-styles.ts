import { cardLayoutStyles } from "./card-layout-styles";
import { contentSectionStyles } from "./content-section-styles";
import { pictureSectionStyles } from "./picture-section-styles";
import { tickerSectionStyles } from "./ticker-section-styles";
import { css } from "lit";

// Utility flex class (not in other files)
const flexUtility = css`
  .flex {
    display: flex;
    display: -webkit-flex;
    min-width: 0;
  }
`;

const modernStyles = css`
  ha-card.classic { padding: 0; }
  .classic .card-content { padding: 14px; box-sizing: border-box; gap: 12px; align-items: center; }
  .classic .content { gap: 5px; }
  .classic .content-item { padding: 4px 7px; }
  .classic .ticker { padding: 6px 10px; }
  ha-card.layout-hero .card-content {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
    padding: 0 0 12px;
  }
  ha-card.layout-hero .picture-wrap {
    width: 100%;
    height: auto;
    aspect-ratio: var(--dynamic-entity-card-hero-ratio, 2.8 / 1);
    border-radius: 0;
    padding: 0;
  }
  ha-card.layout-hero .picture-wrap img {
    width: 100%;
    height: 100%;
    border-radius: 0;
    border: 0 !important;
    object-fit: cover;
  }
  ha-card.layout-hero .content { padding: 0 14px; }
  ha-card.layout-centered .card-content {
    flex-direction: column;
    align-items: center;
    gap: 5px;
  }
  ha-card.layout-centered .content { align-items: center; }
  ha-card.layout-compact .card-content { padding: 6px 10px; gap: 5px; }
  ha-card.layout-compact .content { gap: 1px; }
  ha-card.modern {
    padding: 14px;
    border-radius: var(--ha-card-border-radius, 18px);
    cursor: pointer;
  }
  .modern .card-content { align-items: center; gap: 14px; }
  .modern .content { gap: 4px; }
  .modern {
    --_avatar-size: var(--dynamic-entity-card-img-size, var(--ha-person-card-img-size, clamp(3rem, 16cqi, 4.5rem)));
  }
  .modern .picture-wrap {
    width: var(--_picture-size, var(--_avatar-size));
    height: var(--_picture-size, var(--_avatar-size));
    overflow: hidden;
    box-shadow: 0 0 0 2px var(--divider-color, rgba(127,127,127,.25));
  }
  .avatar-fallback {
    width: var(--_avatar-size, 4rem);
    height: var(--_avatar-size, 4rem);
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--secondary-background-color, rgba(127,127,127,.15));
    color: var(--primary-text-color);
    font-size: 1.5rem;
  }
  ha-card:focus-visible { outline: 2px solid var(--primary-color); outline-offset: -2px; }
  :host([card_size="large"]) .modern { --_avatar-size: var(--dynamic-entity-card-img-size, var(--ha-person-card-img-size, clamp(4rem, 22cqi, 6rem))); }
  :host([card_size="wide"]) .modern { padding: 12px 18px; }
  .modern .picture-wrap img { width: 100%; height: 100%; }
  .avatar-fallback ha-icon { --mdc-icon-size: 30px; color: inherit; }
  @container (max-width: 19rem) {
    ha-card.modern .card-content {
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }
    ha-card.modern .content {
      width: 100%;
      align-items: center;
      text-align: center;
    }
    ha-card.modern .person-state { justify-content: center; }
    ha-card.modern .content-item.align-auto { justify-content: center; text-align: center; }
  }
  .person-name {
    font-size: 1.15rem;
    font-weight: 600;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }
  .person-state {
    display: flex;
    align-items: center;
    gap: 7px;
    color: var(--secondary-text-color);
    font-size: .9rem;
    text-transform: capitalize;
  }
  .status-dot {
    width: 8px;
    height: 8px;
    flex: none;
    border-radius: 50%;
    background: var(--disabled-text-color, #888);
  }
  .status-dot[data-state="home"] { background: var(--success-color, #43a047); }
  .status-dot[data-state="not_home"] { background: var(--info-color, #2196f3); }
  .modern .ticker-container.has-ticker {
    margin-top: 10px;
    border-top: 1px solid var(--divider-color, rgba(127,127,127,.25));
  }
  @media (prefers-reduced-motion: reduce) {
    .ticker-wrapper.scroll-left, .ticker-wrapper.scroll-right { animation: none !important; }
    .ticker-content { overflow: auto; }
  }
`;

// Main export: combine all style modules
export const cardStyles = [
  cardLayoutStyles,
  modernStyles,
  flexUtility,
  contentSectionStyles,
  pictureSectionStyles,
  tickerSectionStyles,
];
