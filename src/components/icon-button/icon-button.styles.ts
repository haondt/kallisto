import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: inline-flex;
                --_icon-button-color-override: initial;
            }
            k-button {
                --_button-color-override: var(--_icon-button-color-override);
                --k-control-height: calc(1rem + 2 * var(--k-line-spacing));
                --k-control-padding-x: var(--k-line-spacing);
            }
        }
    `,
];
