import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                --_icon-gap: var(--k-line-spacing);
                display: block;
            }
            :host([active]) {
                color: var(--k-color-accent);
            }
            .row {
                position: relative;
                display: flex;
                align-items: center;
                gap: var(--_icon-gap);
                width: 100%;
                text-align: left;
            }
            a.row {
                cursor: pointer;
            }
            a.row:focus-visible {
                outline: var(--k-border-focus-width) solid var(--k-color-primary);
                outline-offset: -1px;
            }
            ::slotted(:is(a, button)) {
                color: inherit !important;
                text-decoration: none !important;
            }
            ::slotted(:is(a, button))::after {
                content: "";
                position: absolute;
                inset: 0;
                cursor: pointer;
            }
            ::slotted(:is(a, button):focus-visible)::after {
                outline: var(--k-border-focus-width) solid var(--k-color-primary);
                outline-offset: -1px;
            }
            /* The width of a k-icon, so a letter centres on the icons above and below it. */
            .letter {
                flex: none;
                width: var(--k-icon-size);
                text-align: center;
            }
            /* Collapsed to no width but kept on one line, so the row keeps its height and the label stays readable to assistive technology. */
            .label.railed {
                flex: none;
                width: 0;
                overflow: hidden;
                white-space: nowrap;
            }
        }
    `,
];
