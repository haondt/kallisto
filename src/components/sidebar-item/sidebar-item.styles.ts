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
                text-align: left;
                cursor: pointer;
            }
            :host([active]) :is(a, button) {
                color: var(--k-color-accent);
            }
            a:focus-visible,
            button:focus-visible {
                outline: var(--k-border-focus-width) solid var(--k-color-primary);
                outline-offset: -1px;
            }
        }
    `,
];
