import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: flex;
                flex-grow: var(--_tab-flex-grow, 0);
                height: var(--k-control-height);
                border-bottom: var(--k-border-width) solid transparent;
                transition: border-bottom-color var(--k-hover-transition-duration-leave) var(--k-hover-transition-timing);
            }
            a,
            button {
                display: flex;
                align-items: center;
                flex-grow: 1;
                justify-content: var(--_tab-justify, flex-start);
                height: 100%;
                padding: 0 var(--k-control-padding-x);
                white-space: nowrap;
                cursor: pointer;
            }
            :host(:not([active]):hover) {
                border-bottom-color: var(--k-color-text);
                transition-duration: var(--k-hover-transition-duration-enter);
            }
            :host([active]) {
                border-bottom-color: var(--k-color-accent);
            }
            :host([active]) :is(a, button) {
                color: var(--k-color-accent);
            }
            a:focus-visible,
            button:focus-visible {
                outline: var(--k-border-focus-width) solid var(--k-color-primary);
                outline-offset: -1px;
            }
        }
    `,
];
