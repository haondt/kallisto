import { css, unsafeCSS } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { DEVICES } from "../../core/responsive/devices.ts";
import { LITE_FRAME_STYLES } from "../frame/frame.lite.ts";

const railed = unsafeCSS(`[rail]:state(${DEVICES.desktop})`);

export const styles = [
    KallistoElement.styles,
    LITE_FRAME_STYLES,
    css`
        @layer k-component {
            :host {
                display: block;
                width: var(--k-sidebar-width);
            }
            :host(${railed}) {
                width: var(--k-sidebar-rail-width);
            }
        }
    `,
];
