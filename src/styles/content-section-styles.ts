// Styles for the content section (grid, items, alignment, text)
import { css } from "lit";

export const contentSectionStyles = css`
  .card-content {
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    align-items: stretch;
    gap: 0.5rem;
    flex: 1 1 auto;
    width: 100%;
    min-height: 0;
    justify-content: flex-start;
  }

  .content {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
    flex: 1 1 auto;
    min-width: 0;
  }

  .content.grid {
    display: grid;
    grid-template-columns: repeat(var(--content-columns, 2), minmax(0, 1fr));
    align-items: start;
    gap: 0.25rem;
  }

  .content-item {
    display: flex;
    align-items: flex-start;
    gap: 0.25rem;
    font-size: var(--dynamic-entity-card-font-size, var(--ha-person-card-font-size, 0.95rem));
    line-height: 1.2;
    width: 100%;
    border-radius: 0.375rem;
    padding: 0.125rem 0.25rem;
    min-width: 0;
    box-sizing: border-box;
  }
  .content-item .icon {
    flex-shrink: 0;
  }
  .content-item span {
    flex: 1 1 auto;
    min-width: 0;
    display: block;
    word-break: break-word;
    white-space: normal;
    line-height: 1.3;
  }
  .content-item.align-left {
    justify-content: flex-start;
    text-align: left;
  }
  .content-item.align-center {
    justify-content: center;
    align-items: center;
    text-align: center;
  }
  .content-item.align-right {
    justify-content: flex-end;
    text-align: right;
  }
  .content-item.bold {
    font-weight: 600;
  }
  .content-item.italic {
    font-style: italic;
  }
  .content-item.secondary {
    font-weight: 400;
    color: var(--secondary-text-color);
  }
`;
