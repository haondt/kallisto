import { css, unsafeCSS } from "lit";
import { CONTROL_STATES } from "../../core/form/control-states.ts";
import { formStyles } from "../../core/form/styles.ts";

export const styles = [
    formStyles,
    css`
        @layer k-component {
            k-text-control::part(input) {
                font-family: var(--k-monospace-fonts);
            }
            :host(:state(${unsafeCSS(CONTROL_STATES.reporting)})) k-text-control::part(input) {
                border-color: var(--k-color-danger);
            }
        }
    `,
];
