import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: inline-flex;
                vertical-align: middle;
            }
            :host([hidden]) {
                display: none;
            }
            k-chip::part(label) {
                box-sizing: content-box;
                width: var(--_skeleton-label-width);
            }
            .skeleton {
                display: block;
                height: 1em; /* for browsers without lh */
                height: 1lh;
            }
        }
    `,
];
