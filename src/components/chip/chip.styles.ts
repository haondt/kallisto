import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: inline-flex;
                vertical-align: middle;
                --_chip-text: var(--k-color-text);
                --_chip-fill: var(--k-color-chip-background);
                --_chip-border: none;
            }
            .segment {
                display: flex;
                align-items: center;
                justify-content: center;
                padding: var(--k-chip-padding-y) var(--k-chip-padding-x);
                font-size: var(--k-chip-font-size);
                font-weight: var(--k-chip-font-weight);
                /* Not "normal": that depends on the font, so monospace chips would be taller. */
                line-height: 1.17;
                white-space: nowrap;
            }
            .segment:first-child {
                border-top-left-radius: var(--k-border-radius);
                border-bottom-left-radius: var(--k-border-radius);
            }
            .segment:last-child {
                border-top-right-radius: var(--k-border-radius);
                border-bottom-right-radius: var(--k-border-radius);
            }
            .segment:not(:last-child) {
                border-right: var(--k-border-width) solid var(--k-color-border);
            }
            .label,
            .delete {
                color: var(--k-color-text);
                background: var(--k-color-chip-background);
            }
            .text {
                color: var(--_chip-text);
                background: var(--_chip-fill);
            }
            .delete {
                padding-inline: var(--k-chip-padding-y);
                cursor: pointer;
            }
            .delete:hover {
                background: hsl(from var(--k-color-chip-background) h s calc(l + var(--k-button-hover-delta)));
            }
            .delete k-icon {
                --_icon-size: var(--k-chip-font-size);
            }
            :host([monospace]) .text {
                font-family: var(--k-monospace-fonts);
            }

            :host([color="text-strong"]) {
                --_chip-text: var(--k-color-text-strong);
            }
            :host([color="text"]) {
                --_chip-text: var(--k-color-text);
            }
            :host([color="text-weak"]) {
                --_chip-text: var(--k-color-text-weak);
            }
            :host([color="primary"]) {
                --_chip-text: var(--k-color-primary);
            }
            :host([color="accent"]) {
                --_chip-text: var(--k-color-accent);
            }
            :host([color="danger"]) {
                --_chip-text: var(--k-color-danger);
            }
            :host([color="success"]) {
                --_chip-text: var(--k-color-success);
            }
            :host([color="secret"]) {
                --_chip-text: var(--k-color-secret);
            }
            :host([color="warning"]) {
                --_chip-text: var(--k-color-warning);
            }
            :host([color="border"]) {
                --_chip-text: var(--k-color-border);
            }
            :host([color="background-strong"]) {
                --_chip-text: var(--k-color-background-strong);
            }
            :host([color="chip-background"]) {
                --_chip-text: var(--k-color-chip-background);
            }

            /* fill: the colour becomes the background */
            :host([variant="fill"]) {
                --_chip-fill: var(--_chip-text);
            }
            :host([variant="fill"]) .text {
                color: var(--k-color-background);
            }

            :host(:is([variant="border"], [variant="outline"])) {
                --_chip-fill: var(--k-color-background);
                --_chip-border: var(--k-border-width) solid var(--k-color-border);
            }
            :host([variant="outline"]) {
                --_chip-border: var(--k-border-width) solid var(--_chip-text);
            }
            :host(:is([variant="border"], [variant="outline"])) .segment:not(.label) {
                border-top: var(--_chip-border);
                border-bottom: var(--_chip-border);
                padding-block: calc(var(--k-chip-padding-y) - var(--k-border-width));
            }
            :host(:is([variant="border"], [variant="outline"])) .segment:not(.label):first-child {
                border-left: var(--_chip-border);
            }
            :host(:is([variant="border"], [variant="outline"])) .segment:last-child {
                border-right: var(--_chip-border);
            }
            :host(:is([variant="border"], [variant="outline"])) .label {
                border-right: none;
            }
            :host(:is([variant="border"], [variant="outline"])) .delete {
                background: var(--k-color-background);
            }
            :host(:is([variant="border"], [variant="outline"])) .delete:hover {
                background: var(--k-color-background-strong);
            }

            :host(:is([variant="ghost"], [variant="borderless"])) {
                --_chip-fill: transparent;
            }
            :host(:is([variant="ghost"], [variant="borderless"])) .delete {
                background: transparent;
            }
            :host([variant="borderless"]) .text {
                border-right: none;
            }
            :host([variant="borderless"]) .delete {
                border-radius: var(--k-border-radius);
            }
            :host([variant="borderless"]) .delete:hover {
                background: var(--k-color-background-strong);
            }
        }
    `,
];
