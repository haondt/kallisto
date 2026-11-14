import { css, unsafeCSS } from "lit";
import { CONTROL_STATES } from "../../core/form/control-states.ts";
import { formStyles } from "../../core/form/styles.ts";

export const styles = [
    formStyles,
    css`
        @layer k-component {
            .wrap {
                position: relative;
            }
            k-text-control::part(input) {
                padding-inline-end: calc(var(--k-control-padding-x) + var(--_suffix-width, 0px) + var(--_status-width, 0px));
            }
            :host(:state(${unsafeCSS(CONTROL_STATES.reporting)})) k-text-control::part(input) {
                border-color: var(--k-color-danger);
            }
            .suffix {
                position: absolute;
                inset-block: 0;
                inset-inline-end: var(--k-control-padding-x);
                display: flex;
                align-items: center;
                color: var(--k-color-text-weak);
                pointer-events: none;
            }
        }
    `,
];
