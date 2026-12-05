import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { cellStyles } from "../td/cell.styles.ts";

export const styles = [
    KallistoElement.styles,
    cellStyles,
    css`
        @layer k-component {
            :host {
                font-weight: 500;
                color: var(--k-color-title);
                --_sort-color: var(--k-color-border);
            }
            :host([sort]) {
                --_sort-color: var(--k-color-accent);
            }
            button {
                display: inline-flex;
                align-items: center;
                gap: calc(var(--k-line-spacing) / 2);
                font-weight: inherit;
                color: inherit;
                cursor: pointer;
            }
            button:focus-visible {
                outline: var(--k-border-focus-width) solid var(--k-color-primary);
                outline-offset: 2px;
            }
            k-icon {
                color: var(--_sort-color);
            }
        }
    `,
];
