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
                --_toast-color: initial;
                --_toast-shadow: var(--k-blend-box-shadow);
                --_toast-duration: var(--k-toast-duration);
                --_toast-leave-duration: var(--k-toast-leave-duration);
            }
            [part="frame"] {
                --_frame-border-color: var(--_toast-color, var(--k-color-border));
                background: var(--k-color-background);
                box-shadow: var(--_toast-shadow);
            }
            .title {
                display: flex;
                align-items: center;
                gap: var(--k-line-spacing);
                font-size: var(--k-subtitle-font-size);
                font-weight: var(--k-subtitle-font-weight);
                color: var(--_toast-color, var(--k-color-subtitle));
            }
            .spacer {
                flex: 1;
            }
        }
    `,
];
