// Styles for the main card layout and general structure
import { css } from "lit";

export const cardLayoutStyles = css`
  :host {
    display: block;
    container-type: inline-size;
    box-sizing: border-box;
  }

  ha-card {
    flex-direction: column;
    flex: 1;
    padding: 16px 0 0 0;
    position: relative;
    overflow: hidden;
  }

  .flex {
    display: flex;
    display: -webkit-flex;
    min-width: 0;
  }
`;
