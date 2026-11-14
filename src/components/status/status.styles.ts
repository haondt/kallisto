import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: inline-flex;
                align-items: center;
                color: var(--_status-color);
            }
            :host([hidden]) {
                display: none;
            }
            .symbol,
            .anchor {
                display: inline-flex;
                align-items: center;
            }
            /* The tooltip resets color, and the anchor is slotted into it. */
            .anchor {
                color: var(--_status-color);
                cursor: pointer;
            }
        }
    `,
];
