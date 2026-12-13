import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                --_icon-size: var(--k-icon-size);
                --_icon-vertical-align: var(--k-icon-vertical-align);
                display: inline-flex;
                flex: none;
                width: var(--_icon-size);
                height: var(--_icon-size);
                vertical-align: var(--_icon-vertical-align);
                color: inherit;
            }
            :host([size="s"]) {
                --_icon-size: 12px;
            }
            :host([size="l"]) {
                --_icon-size: 24px;
            }
            :host([size="xl"]) {
                --_icon-size: 32px;
            }
            span {
                display: flex;
                width: 100%;
                height: 100%;
            }
            svg {
                width: 100%;
                height: 100%;
            }
            svg:not([fill]) {
                fill: currentColor;
            }
        }
    `,
];
