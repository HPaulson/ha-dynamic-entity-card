import { css } from "lit";

export const tickerSectionStyles = css`
  .ticker-container {
    width: 100%;
    min-width: 0;
    margin: 0;
    flex: 0 0 auto;
    overflow: hidden;
  }
  .ticker-container:not(.has-ticker) { display: none; }
  .ticker {
    display: flex;
    align-items: center;
    gap: .5em;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
    padding: .35em .65em;
    overflow: hidden;
  }
  .ticker-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
  }
  .ticker-icon ha-icon, .ticker-icon ha-state-icon {
    --mdc-icon-size: var(--dynamic-entity-card-icon-size, var(--ha-person-card-icon-size, 1.15em));
  }
  .ticker-content {
    flex: 1 1 0;
    min-width: 0;
    overflow: hidden;
  }
  .ticker-wrapper {
    display: flex;
    align-items: center;
    width: max-content;
  }
  .ticker-copy {
    display: inline-flex;
    align-items: center;
    flex: 0 0 auto;
    column-gap: var(--dynamic-entity-card-ticker-gap, var(--ha-person-card-ticker-gap, 1.5em));
  }
  .ticker-text {
    display: inline-block;
    white-space: nowrap;
    font-size: var(--dynamic-entity-card-ticker-size, var(--ha-person-card-ticker-size, .9rem));
    line-height: 1.4;
    color: var(--primary-text-color);
    font-weight: 400;
  }
  .ticker-text.bold { font-weight: 600; }
  .ticker-text.italic { font-style: italic; }
  .ticker-duplicate { display: none; }
  .ticker-content:not(.is-scrolling) .ticker-wrapper {
    width: 100%;
    justify-content: center;
  }
  .ticker-content.is-static .ticker-copy { max-width: 100%; }
  .ticker-content.is-static .ticker-text,
  .ticker-content.is-static .ticker-copy { white-space: normal; overflow-wrap: anywhere; }
  .ticker-content:not(.is-scrolling) .ticker-text {
    text-align: center;
  }
  .ticker-content.is-scrolling .ticker-copy {
    padding-inline-end: var(--dynamic-entity-card-ticker-gap, var(--ha-person-card-ticker-gap, 1.5em));
  }
  .ticker-content.is-scrolling .ticker-duplicate { display: inline-flex; }
  .ticker-wrapper.scroll-left {
    animation: ticker-left var(--ticker-duration) linear infinite;
  }
  .ticker-wrapper.scroll-right {
    animation: ticker-right var(--ticker-duration) linear infinite;
  }
  @keyframes ticker-left {
    from { transform: translateX(0); }
    to { transform: translateX(-50%); }
  }
  @keyframes ticker-right {
    from { transform: translateX(-50%); }
    to { transform: translateX(0); }
  }
  .ticker:hover .ticker-wrapper,
  :host(:focus-visible) .ticker-wrapper { animation-play-state: paused; }
  @media (prefers-reduced-motion: reduce) {
    .ticker-content.is-scrolling { overflow: auto; }
    .ticker-content.is-scrolling .ticker-wrapper { animation: none; width: 100%; }
    .ticker-content.is-scrolling .ticker-copy { padding-inline-end: 0; max-width: 100%; }
    .ticker-content.is-scrolling .ticker-text { white-space: normal; overflow-wrap: anywhere; }
    .ticker-content.is-scrolling .ticker-duplicate { display: none; }
  }
`;
