import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: contents;
                --_tooltip-delay: var(--k-tooltip-delay);
            }
            k-frame {
                white-space: nowrap;
            }
        }
    `,
];
