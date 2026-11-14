import { css, unsafeCSS } from "lit";
import { formStyles } from "../../core/form/styles.ts";
import { STATUS_CLASS } from "../../core/status.ts";

export const styles = [
    formStyles,
    css`
        @layer k-component {
            input {
                display: block;
                width: 100%;
                font: inherit;
                height: var(--k-control-height);
                padding: 0 var(--k-control-padding-x);
                padding-inline-end: calc(var(--k-control-padding-x) + var(--_status-width, 0px));
                /* Cancels the end padding's share of the field's intrinsic width, so a status appearing doesn't widen it. Block, so the negative margin can't shift an inline box */
                margin-inline-end: calc(-1 * var(--_status-width, 0px));
            }
            /* A control around this one can put something at the end of the input, such as a unit. */
            .${unsafeCSS(STATUS_CLASS)} {
                inset-inline-end: calc(var(--k-control-padding-x) + var(--_suffix-width, 0px));
            }
        }
    `,
];
