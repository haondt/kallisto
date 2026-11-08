import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: flex;
                height: var(--k-menu-item-height);
                cursor: pointer;
            }
            k-frame {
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
