import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                position: relative;
                display: inline-flex;
                /* Read by the code: how long the check stays after a copy. */
                --_copy-button-copied-duration: var(--k-ephemeral-state-duration-s);
            }
            /* Read by screen readers, not shown. */
            .status {
                position: absolute;
                width: 1px;
                height: 1px;
                overflow: hidden;
                clip-path: inset(50%);
                white-space: nowrap;
            }
        }
    `,
];
