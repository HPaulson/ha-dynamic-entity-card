import { TickerConfig } from "../types";

/** Widths are measured in CSS pixels. Speed is pixels per second. */
export function tickerMetrics(textWidth: number, viewportWidth: number, gap: number, speed: number) {
  const scrolling = Number.isFinite(speed) && speed > 0 &&
    viewportWidth > 0 && textWidth > viewportWidth;
  return {
    scrolling,
    duration: scrolling ? (textWidth + Math.max(0, gap)) / speed : 0,
  };
}

export function scheduleTickerOverflowCheck(shadowRoot: ShadowRoot | null, tickerId: string, ticker?: TickerConfig) {
  if (!shadowRoot) return;
  const content = shadowRoot.getElementById(`ticker-content-${tickerId}`);
  const track = shadowRoot.getElementById(`ticker-wrapper-${tickerId}`);
  const text = track?.querySelector<HTMLElement>(".ticker-text");
  const copy = track?.querySelector<HTMLElement>(".ticker-copy");
  if (!content || !track || !text || !copy) return;

  // Measure the untransformed text. The gap belongs to the copy, outside the text.
  const textWidth = text.scrollWidth;
  const gap = parseFloat(getComputedStyle(copy).columnGap) || 0;
  const { scrolling, duration } = tickerMetrics(textWidth, content.clientWidth, gap, ticker?.speed ?? 50);
  const right = scrolling && ticker?.direction === "right";

  const staticText = ticker?.speed !== undefined && ticker.speed <= 0;
  content.classList.toggle("is-static", staticText);
  const durationValue = `${duration}s`;
  if (track.style.getPropertyValue("--ticker-duration") !== durationValue) {
    track.style.setProperty("--ticker-duration", durationValue);
  }
  track.classList.toggle("scroll-left", scrolling && !right);
  track.classList.toggle("scroll-right", right);
  track.classList.toggle("no-scroll", !scrolling);
  content.classList.toggle("is-scrolling", scrolling);
}
