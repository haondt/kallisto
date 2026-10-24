import { css } from "lit";
import { KallistoElement } from "../../core/base-element.ts";

export const styles = [
  KallistoElement.styles,
  css`
    @layer k-component {
      :host {
        display: inline-block;
      }
      :host([disabled]) {
        pointer-events: none;
        opacity: 0.5;
      }
      button {
        --button-fg: var(--k-color-text);
        --button-bg: var(--k-color-background-strong);
        height: var(--k-control-height);
        padding: 0 var(--k-control-padding-x);
        white-space: nowrap;
        color: var(--button-fg);
        background: var(--button-bg);
        border: var(--k-border-width) solid var(--k-color-border);
        border-radius: var(--k-border-radius);
        cursor: pointer;
        transition: border-color var(--k-hover-transition-duration-leave) var(--k-hover-transition-timing);
      }
      button:hover {
        border-color: var(--k-color-border-strong);
        transition-duration: var(--k-hover-transition-duration-enter);
      }
      button:focus-visible {
        outline: var(--k-border-focus-width) solid var(--k-color-primary);
        outline-offset: 1px;
      }
      :host([variant="primary"]) button {
        --button-fg: var(--k-color-background);
        --button-bg: var(--k-color-primary);
        border-color: transparent;
        font-weight: 400;
      }
      :host([variant="primary"]) button:hover {
        --button-bg: hsl(from var(--k-color-primary) h s calc(l + var(--k-button-hover-delta)));
      }
    }
  `,
];
