import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { LITE_FRAME_STYLES } from "../frame/frame.lite.ts";

export const styles = [
    KallistoElement.styles,
    LITE_FRAME_STYLES,
    css`
        @layer k-component {
            :host {
                display: block;
                text-align: start;
                --_card-color: initial;
                --_card-fg: initial;
                --_card-label-gap: var(--k-line-spacing);
            }

            /* The code sets --_card-color and --_card-fg on the frame, except for the default color, which falls back to neutral colors. */
            k-lite-frame {
                --_card-border-color: var(--_card-color, var(--k-color-border));
                --_card-fill-color: var(--_card-color, var(--k-color-background-strong));
                --_card-fill-text-color: var(--_card-fg, var(--k-color-text));
                --_card-fill-title-color: var(--_card-fg, var(--k-color-subtitle));
                --_frame-border-color: var(--_card-border-color);
                background: var(--k-color-background);
            }
            :host([variant="fill"]) k-lite-frame {
                --_frame-border-color: var(--_card-fill-color);
                color: var(--_card-fill-text-color);
                background: var(--_card-fill-color);
            }
            :host([variant="fill"]) k-section {
                --_section-title: var(--_card-fill-title-color);
            }

            .template-label {
                display: inline-flex;
                align-items: center;
                gap: var(--_card-label-gap);
            }
        }
    `,
];
