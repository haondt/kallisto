import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: inline-block;
                /* Read by the code: how long a show event waits before the spinner appears. */
                --button-loading-delay: var(--k-loading-delay);
                --button-disabled-opacity: var(--k-disabled-opacity);
            }
            :host([disabled]),
            :host([loading]) {
                pointer-events: none;
            }
            :host([disabled]) {
                opacity: var(--button-disabled-opacity);
            }
            button {
                position: relative;
                height: var(--k-control-height);
                padding: 0 var(--k-control-padding-x);
                white-space: nowrap;
                color: var(--button-fg);
                background: var(--button-bg);
                border-radius: var(--k-border-radius);
                cursor: pointer;
            }

            :host([color="text-strong"]) button {
                --button-color: var(--k-color-text-strong);
            }
            :host([color="text"]) button {
                --button-color: var(--k-color-text);
            }
            :host([color="text-weak"]) button {
                --button-color: var(--k-color-text-weak);
            }
            :host([color="primary"]) button {
                --button-color: var(--k-color-primary);
            }
            :host([color="accent"]) button {
                --button-color: var(--k-color-accent);
            }
            :host([color="danger"]) button {
                --button-color: var(--k-color-danger);
            }
            :host([color="success"]) button {
                --button-color: var(--k-color-success);
            }
            :host([color="secret"]) button {
                --button-color: var(--k-color-secret);
            }

            :host([variant="fill"]) button {
                --button-fg: var(--k-color-background);
                --button-bg: var(--button-color);
                font-weight: 400;
            }
            :host([variant="fill"]) button:hover {
                --button-bg: hsl(from var(--button-color) h s calc(l + var(--k-button-hover-delta)));
            }
            :host(:not([variant="fill"]):not([color="text-strong"])) button {
                font-weight: 400;
            }
            :host([variant="ghost"]) button {
                --button-fg: var(--button-color);
            }
            :host([variant="skeleton"]) button {
                --button-fg: var(--button-color);
                --k-control-padding-x: 0;
                --k-control-height: initial;
            }
            :host([variant="outline"]) button {
                --button-fg: var(--button-color);
                --button-bg: var(--k-color-background);
                border: var(--k-border-width) solid var(--button-color);
            }
            :host([variant="border"]) button {
                --button-fg: var(--button-color);
                --button-bg: var(--k-color-background);
                border: var(--k-border-width) solid var(--k-color-border);
            }
            :host([variant="borderless"]) button {
                --button-fg: var(--button-color);
                --button-bg: var(--k-color-background);
            }
            :host(:is([variant="outline"], [variant="border"], [variant="borderless"])) button:hover {
                --button-bg: var(--k-color-background-strong);
            }

            :host([toggleable]:not([toggled], [variant="fill"])) button {
                --button-fg: var(--k-color-border);
            }
            :host([toggleable][variant="fill"]:not([toggled])) button {
                --button-bg: var(--k-color-border);
            }
            :host([toggleable][variant="fill"]:not([toggled])) button:hover {
                --button-bg: hsl(from var(--k-color-border) h s calc(l + var(--k-button-hover-delta)));
            }

            :host([loading]) button {
                color: transparent;
            }
            :host([loading]) k-icon {
                --icon-size: calc(var(--k-text-font-size) * 1.25);
                position: absolute;
                inset: 0;
                margin: auto;
                color: var(--button-fg);
                animation: k-button-spin 0.8s linear infinite;
            }
            @keyframes k-button-spin {
                to {
                    transform: rotate(360deg);
                }
            }
        }
    `,
];
