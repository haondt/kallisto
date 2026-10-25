import { css } from "lit";
import { KallistoElement } from "../../core/base-element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: block;
                width: var(--k-sidebar-width);
                padding: var(--k-card-spacing);
                overflow-y: auto;
                border-right: var(--k-border-width) solid var(--k-color-border);
            }
            nav {
                display: flex;
                flex-direction: column;
                gap: var(--k-line-spacing);
            }
        }
    `,
];
