import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                --_field-max-width: initial;
                display: block;
                max-width: var(--_field-max-width);
            }
            :host([maxwidth="shrink"]) {
                width: fit-content;
                max-width: 100%;
            }
            :host([maxwidth="s"]) {
                --_field-max-width: var(--k-field-max-width-s);
            }
            :host([maxwidth="m"]) {
                --_field-max-width: var(--k-field-max-width-m);
            }
            :host([maxwidth="l"]) {
                --_field-max-width: var(--k-field-max-width-l);
            }
            :host([maxwidth="xl"]) {
                --_field-max-width: var(--k-field-max-width-xl);
            }
            :host([maxwidth="full"]) {
                --_field-max-width: none;
            }
            :host([variant="seamless"]),
            :host([variant="seamless"]) .field {
                display: contents;
            }
            :host([variant="seamless"]) {
                font: inherit;
                color: inherit;
            }
            .field {
                display: flex;
                flex-direction: column;
                gap: var(--k-line-spacing);
            }
            [part="label"] {
                font-size: var(--k-label-font-size);
                font-weight: var(--k-label-font-weight);
                color: var(--k-color-label);
            }
            [part="description"],
            [part="note"],
            [part="error"] {
                margin: 0;
            }
            [part="note"] {
                font-size: var(--k-hint-font-size);
                color: var(--k-color-text-weak);
            }
            [part="description"] {
                color: var(--k-color-text);
            }
            [part="error"] {
                color: var(--k-color-danger);
                font-size: var(--k-hint-font-size);
            }
        }
    `,
];
