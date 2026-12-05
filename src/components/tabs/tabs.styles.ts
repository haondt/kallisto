import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { blend } from "../../core/scroll/blend.ts";
import { FADING_ATTRIBUTE, fade } from "../../core/scroll/edge-fade.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: block;
                --_tab-flex-grow: initial;
                --_tab-justify: initial;
            }
            ${blend(":host([sticky])")}
            :host([justify="stretch"]) {
                --_tab-flex-grow: 1;
                --_tab-justify: center;
            }
            :host([justify="stretch"]) ::slotted([slot="start"]),
            :host([justify="stretch"]) ::slotted([slot="end"]) {
                --_tab-flex-grow: initial;
                --_tab-justify: initial;
            }
            .lead {
                flex-grow: 0;
            }
            .spacer {
                flex-grow: 1;
            }
            :host([justify="center"]) .lead,
            :host([justify="end"]) .lead {
                flex-grow: 1;
            }
            :host([justify="end"]) .spacer,
            :host([justify="stretch"]) .spacer {
                flex-grow: 0;
            }
            div {
                display: flex;
                align-items: center;
                overflow-x: auto;
                overflow-y: hidden;
                box-shadow: inset 0 calc(var(--k-border-width) * -1) 0 0 var(--k-color-border);
            }
            ${fade(`div[${FADING_ATTRIBUTE}]`, "x")}
            :host([wrap="wrap"]) div {
                flex-wrap: wrap;
            }
            @media (pointer: coarse) {
                div {
                    scrollbar-width: none;
                }
            }
        }
    `,
];
