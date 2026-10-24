import { css } from "lit";
import { KallistoElement } from "../../core/base-element.ts";

export const styles = [
  KallistoElement.styles,
  css`
    @layer k-component {
      :host {
        display: grid;
        grid-template:
          "header header" auto
          "sidebar body" minmax(0, 1fr)
          / auto minmax(0, 1fr);
        height: 100%;
        background: var(--k-color-background);
      }
      header {
        grid-area: header;
        padding: var(--k-line-spacing) var(--k-card-spacing);
        border-bottom: var(--k-border-width) solid var(--k-color-border);
      }
      ::slotted([slot="sidebar"]) {
        grid-area: sidebar;
      }
      main {
        grid-area: body;
        padding: var(--k-card-spacing);
        overflow: auto;
      }
    }
  `,
];
