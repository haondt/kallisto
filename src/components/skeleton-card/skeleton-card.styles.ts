import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: block;
                text-align: center;
                --skeleton-card-text-color: var(--k-color-text-weak);
                --skeleton-card-fill-color: var(--k-color-background-strong);
            }
            :host([hidden]) {
                display: none;
            }
            k-frame {
                color: var(--skeleton-card-text-color);
                background: var(--skeleton-card-fill-color);
            }
        }
    `,
];
