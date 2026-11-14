import { css, unsafeCSS } from "lit";
import { KallistoElement } from "../base/element.ts";
import { STATUS_CLASS } from "../status.ts";
import { CONTROL_STATES } from "./control-states.ts";

/** What every form control shares: the control's own look. */
export const formStyles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                position: relative;
                display: block;
                --_control-disabled-opacity: var(--k-disabled-opacity);
            }
            :host([disabled]) {
                opacity: var(--_control-disabled-opacity);
            }
            /* Laid over the end of the control, where --_status-width makes room for it. Controls that lay it out themselves reset these. */
            .${unsafeCSS(STATUS_CLASS)} {
                position: absolute;
                inset-block-start: 0;
                inset-inline-end: var(--k-control-padding-x);
                height: var(--k-control-height);
            }
            .control {
                color: var(--k-color-text);
                background: var(--k-color-background);
                border: var(--k-border-width) solid var(--k-color-border);
                border-radius: var(--k-border-radius);
            }
            .control:hover {
                border-color: var(--k-color-border-strong);
            }
            .control:focus,
            .control:focus-within {
                border-color: var(--k-color-primary);
            }
            :host(:state(${unsafeCSS(CONTROL_STATES.reporting)})) .control {
                border-color: var(--k-color-danger);
            }
            :host(:state(${unsafeCSS(CONTROL_STATES.seamless)})) {
                display: inline-block;
                font: inherit;
                color: inherit;
            }
            :host(:state(${unsafeCSS(CONTROL_STATES.seamless)})) .control {
                width: auto;
                height: auto;
                padding: 0;
                border-width: 0;
                border-radius: 0;
                color: inherit;
                background: transparent;
                field-sizing: content;
            }
            :host(:state(${unsafeCSS(CONTROL_STATES.seamless)})) .control:not(:disabled) {
                cursor: pointer;
            }
        }
    `,
];
