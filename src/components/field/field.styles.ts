import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: block;
            }
            :host([seamless]),
            :host([seamless]) .field {
                display: contents;
            }
            :host([seamless]) {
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
            [part="status"],
            [part="error"] {
                margin: 0;
            }
            [part="status"] {
                font-size: var(--k-hint-font-size);
                color: var(--k-color-text-weak);
                white-space: pre-line;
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
