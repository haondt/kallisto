import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { LITE_FRAME_STYLES } from "../frame/frame.lite.ts";

export const styles = [
    KallistoElement.styles,
    LITE_FRAME_STYLES,
    css`
        @layer k-component {
            :host {
                display: contents;
                --_tooltip-delay: var(--k-tooltip-delay);
            }
            k-lite-frame {
                white-space: nowrap;
            }
        }
    `,
];
