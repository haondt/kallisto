import { css, unsafeCSS } from "lit";
import { formStyles } from "../../core/form/styles.ts";
import { STATUS_CLASS } from "../../core/status.ts";

export const styles = [
    formStyles,
    css`
        @layer k-component {
            :host {
                --_checkbox-size: var(--k-checkbox-size);
                --_tick-width: calc(var(--_checkbox-size) / 8);
                --_label-font-size: var(--k-label-font-size);
                --_label-font-weight: var(--k-label-font-weight);
                --_label-color: var(--k-color-label);
            }
            .row {
                display: flex;
                align-items: center;
                gap: var(--k-line-spacing);
            }
            .${unsafeCSS(STATUS_CLASS)} {
                position: static;
                height: auto;
            }
            .check {
                position: relative;
                display: flex;
                align-items: center;
                gap: var(--k-line-spacing);
                cursor: pointer;
                /* Only the box and the text take clicks, not the gap or the empty space beside them. */
                pointer-events: none;
            }
            .box,
            [part="label"],
            input {
                pointer-events: auto;
            }
            [part="label"] {
                font-size: var(--_label-font-size);
                font-weight: var(--_label-font-weight);
                color: var(--_label-color);
            }
            input {
                position: absolute;
                opacity: 0;
                cursor: inherit;
                width: var(--_checkbox-size);
                height: var(--_checkbox-size);
                margin: 0;
            }
            .box {
                display: grid;
                place-items: center;
                flex: none;
                width: var(--_checkbox-size);
                height: var(--_checkbox-size);
                background: var(--k-color-chip-background);
                border-radius: calc(var(--_checkbox-size) / 5);
            }
            /* A tick: the right and bottom edges of a box, turned a quarter of a right angle. The turn leaves it low, so
               it is lifted by sqrt(2) / 16 of the size to centre it. */
            .box::after {
                content: "";
                box-sizing: content-box;
                width: calc(var(--_checkbox-size) / 4);
                height: calc(var(--_checkbox-size) / 2);
                border: solid var(--k-color-chip-background);
                border-width: 0 var(--_tick-width) var(--_tick-width) 0;
                transform: translateY(calc(-1 * sqrt(2) / 16 * var(--_checkbox-size))) rotate(45deg);
                visibility: hidden;
            }
            input:checked + .box {
                background: var(--k-color-primary);
                border: none;
            }
            input:checked + .box::after {
                visibility: visible;
            }
            input:focus-visible + .box {
                outline: var(--k-border-focus-width) solid var(--k-color-primary);
                outline-offset: 1px;
            }
            .box:hover {
                border-color: var(--k-color-border);
            }
            :host([disabled]) .check {
                cursor: default;
            }
        }
    `,
];
