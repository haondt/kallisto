import { css, unsafeCSS } from "lit";
import { CONTROL_STATES } from "../../core/form/control-states.ts";
import { formStyles } from "../../core/form/styles.ts";

export const styles = [
    formStyles,
    css`
        @layer k-component {
            ::slotted(input),
            ::slotted(textarea) {
                box-sizing: border-box;
                appearance: none;
                outline: 0;
                width: 100%;
                font: inherit;
                color: var(--k-color-text);
                background: var(--k-color-background);
                border: var(--k-border-width) solid var(--k-color-border);
                border-radius: var(--k-border-radius);
            }
            ::slotted(input) {
                height: var(--k-control-height);
                padding: 0 var(--k-control-padding-x);
                padding-inline-end: calc(var(--k-control-padding-x) + var(--_status-width, 0px));
            }
            ::slotted(textarea) {
                padding: var(--k-line-spacing) var(--k-control-padding-x);
                padding-inline-end: calc(var(--k-control-padding-x) + var(--_status-width, 0px));
            }
            ::slotted(:is(input, textarea):hover) {
                border-color: var(--k-color-border-strong);
            }
            ::slotted(:is(input, textarea):focus) {
                border-color: var(--k-color-primary);
            }
            :host(:state(${unsafeCSS(CONTROL_STATES.reporting)})) ::slotted(:is(input, textarea)) {
                border-color: var(--k-color-danger);
            }
        }
    `,
];
