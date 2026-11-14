import { css, unsafeCSS } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { COLORS } from "../../core/colors.ts";

const COLOR_RULES = unsafeCSS(
    Object.values(COLORS)
        .map((color) => `:host([color="${color}"]) { --_a-color: var(--k-color-${color}); }`)
        .join("\n"),
);

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                --_a-fg: initial;
                display: inline;
            }
            :host([variant^="button:"]) {
                display: inline-block;
            }
            ::slotted(a) {
                color: var(--_a-fg) !important;
                text-decoration: none !important;
            }
            ::slotted(a:focus-visible) {
                outline: var(--k-border-focus-width) solid var(--k-color-primary) !important;
                outline-offset: 1px !important;
            }
            :host([variant="underline"]) ::slotted(a) {
                text-decoration: underline !important;
            }
            ${COLOR_RULES}

            :host(:is([variant="ghost"], [variant="underline"], [variant="button:ghost"])) {
                --_a-fg: var(--_a-color);
            }

            :host([variant^="button:"]) ::slotted(a) {
                position: relative !important;
                display: inline-flex !important;
                align-items: center !important;
                box-sizing: border-box !important;
                height: var(--k-control-height) !important;
                padding: 0 var(--k-control-padding-x) !important;
                white-space: nowrap !important;
                background: var(--_a-bg) !important;
                border-radius: var(--k-border-radius) !important;
                cursor: pointer !important;
            }
            :host(
                    :is(
                            [variant="button:ghost"],
                            [variant="button:outline"],
                            [variant="button:border"],
                            [variant="button:borderless"]
                        ):not([color="text-strong"])
                )
                ::slotted(a) {
                font-weight: 400 !important;
            }
            :host([variant="button:fill"]) {
                --_a-fg: var(--k-color-background);
            }
            :host([variant="button:fill"]) ::slotted(a) {
                --_a-bg: var(--_a-color);
                font-weight: 400 !important;
            }
            :host([variant="button:fill"]) ::slotted(a:hover) {
                --_a-bg: hsl(from var(--_a-color) h s calc(l + var(--k-a-hover-delta)));
            }
            :host(:is([variant="button:outline"], [variant="button:border"], [variant="button:borderless"])) {
                --_a-fg: var(--_a-color);
            }
            :host([variant="button:outline"]) ::slotted(a) {
                --_a-bg: var(--k-color-background);
                border: var(--k-border-width) solid var(--_a-color) !important;
            }
            :host([variant="button:border"]) ::slotted(a) {
                --_a-bg: var(--k-color-background);
                border: var(--k-border-width) solid var(--k-color-border) !important;
            }
            :host([variant="button:borderless"]) ::slotted(a) {
                --_a-bg: var(--k-color-background);
            }
            :host(:is([variant="button:outline"], [variant="button:border"], [variant="button:borderless"]))
                ::slotted(a:hover) {
                --_a-bg: var(--k-color-background-strong);
            }
        }
    `,
];
