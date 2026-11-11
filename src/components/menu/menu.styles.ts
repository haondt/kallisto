import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: contents;
            }
            .pointer {
                position: fixed;
                width: 0;
                height: 0;
                pointer-events: none;
            }
            [role="menu"] {
                min-width: var(--k-menu-min-width);
                overflow: hidden;
            }
        }
    `,
];
