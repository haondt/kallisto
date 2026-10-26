import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: block;
                flex-shrink: 0;
                width: 100%;
                height: var(--k-border-width);
                background: var(--k-color-border);
            }
            :host([hidden]) {
                display: none;
            }
            :host([spacing="none"]) {
                margin-block: 0;
            }
            :host([spacing="line"]) {
                margin-block: var(--k-line-spacing);
            }
            :host([spacing="card"]) {
                margin-block: var(--k-card-spacing);
            }
            :host([spacing="panel"]) {
                margin-block: var(--k-panel-spacing);
            }
            :host([spacing="s"]) {
                margin-block: calc(var(--k-spacing-multiplier-s) * var(--k-spacing-base));
            }
            :host([spacing="m"]) {
                margin-block: calc(var(--k-spacing-multiplier-m) * var(--k-spacing-base));
            }
            :host([spacing="l"]) {
                margin-block: calc(var(--k-spacing-multiplier-l) * var(--k-spacing-base));
            }
            :host([spacing="xl"]) {
                margin-block: calc(var(--k-spacing-multiplier-xl) * var(--k-spacing-base));
            }
        }
    `,
];
