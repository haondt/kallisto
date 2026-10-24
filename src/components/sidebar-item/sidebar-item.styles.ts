import { css } from "lit";
import { KallistoElement } from "../../core/base-element.ts";

export const styles = [
  KallistoElement.styles,
  css`
    @layer k-component {
      :host {
        display: block;
      }
      a,
      button {
        display: block;
        width: 100%;
        padding: var(--k-line-spacing);
        text-align: left;
        border-radius: var(--k-border-radius);
        cursor: pointer;
      }
      a:hover,
      button:hover {
        background: var(--k-color-background);
      }
      :host([active]) :is(a, button) {
        color: var(--k-color-title);
        background: var(--k-color-background);
        box-shadow: inset 2px 0 0 var(--k-color-primary);
      }
      a:focus-visible,
      button:focus-visible {
        outline: var(--k-border-focus-width) solid var(--k-color-primary);
        outline-offset: -1px;
      }
    }
  `,
];
