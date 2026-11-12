import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: block;
                text-align: start;
                --card-label-gap: var(--k-line-spacing);
            }
            :host([hidden]) {
                display: none;
            }

            /* The code sets --card-color and --card-fg on the frame, except for the default color, which falls back to neutral colors. */
            k-frame {
                --card-border-color: var(--card-color, var(--k-color-border));
                --card-fill-color: var(--card-color, var(--k-color-background-strong));
                --card-fill-text-color: var(--card-fg, var(--k-color-text));
                --card-fill-title-color: var(--card-fg, var(--k-color-subtitle));
                --frame-border-color: var(--card-border-color);
            }
            :host([variant="fill"]) k-frame {
                --frame-border-color: var(--card-fill-color);
                color: var(--card-fill-text-color);
                background: var(--card-fill-color);
            }
            :host([variant="fill"]) k-section {
                --section-title: var(--card-fill-title-color);
            }

            .template-label {
                display: inline-flex;
                align-items: center;
                gap: var(--card-label-gap);
            }
        }
    `,
];
