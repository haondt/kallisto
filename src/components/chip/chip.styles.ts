import { css } from "lit";
import { KallistoElement } from "../../core/base-element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: inline-flex;
                vertical-align: middle;
                --chip-text: var(--k-color-text);
                --chip-fill: var(--k-color-chip-background);
                --chip-border: none;
            }
            :host([hidden]) {
                display: none;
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
                color: var(--chip-text);
                background: var(--chip-fill);
            }
            .delete {
                padding-inline: var(--k-chip-padding-y);
                cursor: pointer;
            }
            .delete:hover {
                background: hsl(from var(--k-color-chip-background) h s calc(l + var(--k-button-hover-delta)));
            }
            .delete k-icon {
                --icon-size: var(--k-chip-font-size);
            }
            :host([monospace]) .text {
                font-family: var(--k-monospace-fonts);
            }

            :host([color="text-strong"]) {
                --chip-text: var(--k-color-text-strong);
            }
            :host([color="text"]) {
                --chip-text: var(--k-color-text);
            }
            :host([color="text-weak"]) {
                --chip-text: var(--k-color-text-weak);
            }
            :host([color="primary"]) {
                --chip-text: var(--k-color-primary);
            }
            :host([color="border"]) {
                --chip-text: var(--k-color-border);
            }
            :host([color="background-strong"]) {
                --chip-text: var(--k-color-background-strong);
            }
            :host([color="chip-background"]) {
                --chip-text: var(--k-color-chip-background);
            }

            /* fill: the colour becomes the background */
            :host([variant="fill"]) {
                --chip-fill: var(--chip-text);
            }
            :host([variant="fill"]) .text {
                color: var(--k-color-background);
            }

            :host(:is([variant="border"], [variant="outline"])) {
                --chip-fill: var(--k-color-background);
                --chip-border: var(--k-border-width) solid var(--k-color-border);
            }
            :host([variant="outline"]) {
                --chip-border: var(--k-border-width) solid var(--chip-text);
            }
            :host(:is([variant="border"], [variant="outline"])) .segment:not(.label) {
                border-top: var(--chip-border);
                border-bottom: var(--chip-border);
                padding-block: calc(var(--k-chip-padding-y) - var(--k-border-width));
            }
            :host(:is([variant="border"], [variant="outline"])) .segment:not(.label):first-child {
                border-left: var(--chip-border);
            }
            :host(:is([variant="border"], [variant="outline"])) .segment:last-child {
                border-right: var(--chip-border);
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
                --chip-fill: transparent;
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
