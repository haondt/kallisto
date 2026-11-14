import { css, unsafeCSS } from "lit";
import { CONTROL_STATES } from "../../core/form/control-states.ts";
import { formStyles } from "../../core/form/styles.ts";

export const styles = [
    formStyles,
    css`
        @layer k-component {
            textarea {
                display: block;
                width: 100%;
                height: 100%;
                padding: var(--k-line-spacing) var(--k-control-padding-x);
                padding-inline-end: calc(var(--k-control-padding-x) + var(--_status-width, 0px));
                /* Cancels the end padding's share of the field's intrinsic width, so a status appearing doesn't widen it. Block, so the negative margin can't shift an inline box */
                margin-inline-end: calc(-1 * var(--_status-width, 0px));
                resize: vertical;
            }
            :host([autogrow]) textarea {
                field-sizing: content;
                resize: none;
            }
            :host(:state(${unsafeCSS(CONTROL_STATES.seamless)})) textarea {
                width: 100%;
                resize: none;
            }
        }
    `,
];
