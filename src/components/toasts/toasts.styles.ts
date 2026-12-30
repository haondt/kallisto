import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: contents;
                --_toasts-width: var(--k-toasts-width);
                --_toasts-offset: var(--k-card-spacing);
            }
            .stack {
                position: fixed;
                inset: 0 0 auto auto;
                box-sizing: border-box;
                width: min(var(--_toasts-width) + 2 * var(--_toasts-offset), 100%);
                max-height: 100dvh;
                margin: 0;
                border: 0;
                padding: var(--_toasts-offset);
                pointer-events: none;
                overflow: auto;
                background: transparent;
                color: inherit;
            }
            .stack:popover-open {
                display: flex;
                flex-direction: column;
            }
            .toasts {
                display: flex;
                flex-direction: column-reverse;
                flex-shrink: 0;
                gap: var(--k-card-spacing);
            }
            ::slotted(*) {
                pointer-events: auto;
            }
            :host([placement^="bottom"]) .stack:popover-open {
                flex-direction: column-reverse;
            }
            :host([placement^="bottom"]) .toasts {
                flex-direction: column;
            }
            :host([placement^="bottom"]) .stack {
                top: auto;
                bottom: 0;
            }
            :host([placement$="start"]) .stack {
                inset-inline: 0 auto;
            }
            :host([placement="top"]) .stack,
            :host([placement="bottom"]) .stack {
                inset-inline: 0;
                margin-inline: auto;
            }
        }
    `,
];
