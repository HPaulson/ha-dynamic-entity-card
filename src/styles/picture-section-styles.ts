// Styles for the name row and picture section
import { css } from "lit";

export const pictureSectionStyles = css`
  .name-row {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .name {
    font-weight: 600;
    font-size: var(--dynamic-entity-card-name-size, var(--ha-person-card-name-size, 1rem));
    line-height: 1.2;
  }

  img {
    border-radius: 50%;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    object-fit: cover;
    display: block;
    padding: 0;
    margin: 0;
  }

  .picture-wrap {
    border-radius: 50%;
    padding: 3px;
    width: var(--_picture-size, var(--dynamic-entity-card-img-size, var(--ha-person-card-img-size, 3.75rem)));
    height: var(--_picture-size, var(--dynamic-entity-card-img-size, var(--ha-person-card-img-size, 3.75rem)));
    box-sizing: content-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .icon {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .icon ha-icon, .icon ha-state-icon {
    --mdc-icon-size: var(--dynamic-entity-card-icon-size, var(--ha-person-card-icon-size, 1rem));
  }
`;
