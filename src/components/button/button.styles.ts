import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: inline-block;
                /* Read by the code: how long a show event waits before the spinner appears. */
                --_button-loading-delay: var(--k-loading-delay);
                --_button-disabled-opacity: var(--k-disabled-opacity);
                --_button-color-override: initial;
            }
            :host([disabled]),
            :host([loading]) {
                pointer-events: none;
            }
            :host([disabled]) {
                opacity: var(--_button-disabled-opacity);
            }
            button {
                position: relative;
                height: var(--k-control-height);
                padding: 0 var(--k-control-padding-x);
                white-space: nowrap;
                color: var(--_button-fg);
                background: var(--_button-bg);
                border-radius: var(--k-border-radius);
                cursor: pointer;
            }

            :host([color="text-strong"]) button {
                --_button-color: var(--_button-color-override, var(--k-color-text-strong));
            }
            :host([color="text"]) button {
                --_button-color: var(--_button-color-override, var(--k-color-text));
            }
            :host([color="text-weak"]) button {
                --_button-color: var(--_button-color-override, var(--k-color-text-weak));
            }
            :host([color="primary"]) button {
                --_button-color: var(--_button-color-override, var(--k-color-primary));
            }
            :host([color="accent"]) button {
                --_button-color: var(--_button-color-override, var(--k-color-accent));
            }
            :host([color="danger"]) button {
                --_button-color: var(--_button-color-override, var(--k-color-danger));
            }
            :host([color="success"]) button {
                --_button-color: var(--_button-color-override, var(--k-color-success));
            }
            :host([color="warning"]) button {
                --_button-color: var(--_button-color-override, var(--k-color-warning));
            }
            :host([color="secret"]) button {
                --_button-color: var(--_button-color-override, var(--k-color-secret));
            }

            :host([variant="fill"]) button {
                --_button-fg: var(--k-color-background);
                --_button-bg: var(--_button-color);
                font-weight: 400;
            }
            :host([variant="fill"]) button:hover {
                --_button-bg: hsl(from var(--_button-color) h s calc(l + var(--k-button-hover-delta)));
            }
            :host(:not([variant="fill"]):not([color="text-strong"])) button {
                font-weight: 400;
            }
            :host([variant="ghost"]) button {
                --_button-fg: var(--_button-color);
            }
            :host([variant="plain"]) button {
                --_button-fg: var(--_button-color);
                --k-control-padding-x: 0;
                --k-control-height: initial;
            }
            :host([variant="outline"]) button {
                --_button-fg: var(--_button-color);
                --_button-bg: var(--k-color-background);
                border: var(--k-border-width) solid var(--_button-color);
            }
            :host([variant="border"]) button {
                --_button-fg: var(--_button-color);
                --_button-bg: var(--k-color-background);
                border: var(--k-border-width) solid var(--k-color-border);
            }
            :host([variant="borderless"]) button {
                --_button-fg: var(--_button-color);
                --_button-bg: var(--k-color-background);
            }
            :host(:is([variant="outline"], [variant="border"], [variant="borderless"])) button:hover {
                --_button-bg: var(--k-color-background-strong);
            }

            :host([toggleable]:not([toggled], [variant="fill"])) button {
                --_button-fg: var(--k-color-border);
            }
            :host([toggleable][variant="fill"]:not([toggled])) button {
                --_button-bg: var(--k-color-border);
            }
            :host([toggleable][variant="fill"]:not([toggled])) button:hover {
                --_button-bg: hsl(from var(--k-color-border) h s calc(l + var(--k-button-hover-delta)));
            }

            :host([loading]) button {
                color: transparent;
            }
            :host([loading]) k-spinner {
                position: absolute;
                inset: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--_button-fg);
            }
        }
    `,
];
