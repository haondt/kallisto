import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                --icon-size: var(--k-icon-size);
                display: inline-flex;
                flex: none;
                width: var(--icon-size);
                height: var(--icon-size);
                vertical-align: -0.125em;
                color: inherit;
            }
            :host([size="s"]) {
                --icon-size: 12px;
            }
            :host([size="l"]) {
                --icon-size: 24px;
            }
            :host([size="xl"]) {
                --icon-size: 32px;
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
        }
    `,
];
