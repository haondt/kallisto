import { css, unsafeCSS } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { DEVICES } from "../../core/responsive/devices.ts";
import { LITE_FRAME_STYLES } from "../frame/frame.lite.ts";

export const styles = [
    KallistoElement.styles,
    LITE_FRAME_STYLES,
    css`
        @layer k-component {
            :host {
                display: flex;
                align-items: center;
                gap: var(--k-card-spacing);
                padding: var(--k-card-spacing);
                --_site-header-brand-size: var(--k-brand-font-size);
            }
            .brand {
                flex-shrink: 0;
            }
            .brand-text {
                font-size: var(--_site-header-brand-size);
                font-weight: var(--k-brand-font-weight);
                color: var(--k-color-primary);
                text-transform: uppercase;
                white-space: nowrap;
            }
            .middle {
                flex: 1;
                min-width: 0;
            }
            .end {
                flex-shrink: 0;
            }
            :host(:state(${unsafeCSS(DEVICES.mobile)})) {
                padding: var(--k-line-spacing);
                --_site-header-brand-size: var(--k-text-font-size);
            }
        }
    `,
];
