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
                text-align: center;
                --_skeleton-card-text-color: var(--k-color-text-weak);
                --_skeleton-card-fill-color: var(--k-color-background-strong);
            }
            k-lite-frame {
                color: var(--_skeleton-card-text-color);
                background: var(--_skeleton-card-fill-color);
            }
        }
    `,
];
