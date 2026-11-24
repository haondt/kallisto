import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: contents;
            }
            dialog {
                margin: auto;
            }
            dialog::backdrop {
                background: var(--k-scrim-color);
            }
        }
    `,
];
