import { css } from "lit";
import { KallistoElement } from "../../core/base-element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: block;
                flex-shrink: 0;
                width: 100%;
                height: var(--k-border-width);
                background: var(--k-color-border);
            }
            :host([hidden]) {
                display: none;
            }
        }
    `,
];
