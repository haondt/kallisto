import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: inline-flex;
            }
            /* A component sets its own text colour, so the icon would ignore the button's. */
            k-icon {
                color: inherit;
            }
            k-button {
                --k-control-height: calc(1rem + 2 * var(--k-line-spacing));
                --k-control-padding-x: var(--k-line-spacing);
            }
        }
    `,
];
