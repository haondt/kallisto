import { css, unsafeCSS } from "lit";
import { CONTROL_STATES } from "../../core/form/control-states.ts";
import { formStyles } from "../../core/form/styles.ts";

export const styles = [
    formStyles,
    css`
        @layer k-component {
            textarea {
                width: 100%;
                padding: var(--k-line-spacing) var(--k-control-padding-x);
                resize: vertical;
            }
            :host(:state(${unsafeCSS(CONTROL_STATES.seamless)})) textarea {
                width: 100%;
                resize: none;
            }
        }
    `,
];
