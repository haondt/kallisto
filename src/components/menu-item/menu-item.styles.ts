import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { LITE_FRAME_STYLES } from "../frame/frame.lite.ts";

export const styles = [
    KallistoElement.styles,
    LITE_FRAME_STYLES,
    css`
        @layer k-component {
            :host {
                display: flex;
                height: var(--k-menu-item-height);
                cursor: pointer;
            }
            k-lite-frame {
                flex-grow: 1;
                min-height: inherit;
            }
            :host(:focus) {
                background: var(--k-color-background-strong);
            }
            :host([active]) {
                color: var(--k-color-accent);
            }
            /* Important, because the page's own rule for links wins over anything in here otherwise. */
            ::slotted(a) {
                color: inherit !important;
                text-decoration: none !important;
            }
            k-icon {
                flex: none;
                visibility: hidden;
            }
            :host([active]) k-icon {
                visibility: visible;
            }
        }
    `,
];
