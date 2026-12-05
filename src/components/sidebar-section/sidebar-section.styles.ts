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
            }
            /* Puts the indent line where a collapsible section's is, under the middle of where its chevron would be. */
            k-section {
                --_section-line-offset: var(--_section-chevron-offset);
            }
            .dot {
                position: relative;
                display: flex;
                align-items: center;
                color: var(--k-color-subtitle);
            }
            /* No width but one line, so the row is as tall as the header it stands in for. */
            .label {
                width: 0;
                overflow: hidden;
                white-space: nowrap;
            }
        }
    `,
];
