import { css } from "lit";
import { formStyles } from "../../core/form/styles.ts";

export const styles = [
    formStyles,
    css`
        @layer k-component {
            :host {
                --checkbox-size: var(--k-checkbox-size);
                --tick-width: calc(var(--checkbox-size) / 8);
                --label-font-size: var(--k-label-font-size);
                --label-font-weight: var(--k-label-font-weight);
                --label-color: var(--k-color-label);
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
                font-size: var(--label-font-size);
                font-weight: var(--label-font-weight);
                color: var(--label-color);
            }
            input {
                position: absolute;
                opacity: 0;
                cursor: inherit;
                width: var(--checkbox-size);
                height: var(--checkbox-size);
                margin: 0;
            }
            .box {
                display: grid;
                place-items: center;
                flex: none;
                width: var(--checkbox-size);
                height: var(--checkbox-size);
                background: var(--k-color-chip-background);
                border-radius: calc(var(--checkbox-size) / 5);
            }
            /* A tick: the right and bottom edges of a box, turned a quarter of a right angle. The turn leaves it low, so
               it is lifted by sqrt(2) / 16 of the size to centre it. */
            .box::after {
                content: "";
                box-sizing: content-box;
                width: calc(var(--checkbox-size) / 4);
                height: calc(var(--checkbox-size) / 2);
                border: solid var(--k-color-chip-background);
                border-width: 0 var(--tick-width) var(--tick-width) 0;
                transform: translateY(calc(-1 * sqrt(2) / 16 * var(--checkbox-size))) rotate(45deg);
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
