import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { INHERIT_TYPOGRAPHY } from "../../core/base/styles.ts";
import { FADING_ATTRIBUTE, fade } from "../../core/scroll/edge-fade.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                --_content-max-width: initial;
                ${INHERIT_TYPOGRAPHY}
                display: flex;
                flex-direction: column;
                align-items: center;
                flex: 1 1 auto;
                min-height: 0;
                min-width: 0;
                width: 100%;
                overflow: auto;
            }
            ${fade(`:host([${FADING_ATTRIBUTE}])`)}
            [part="container"] {
                position: relative;
                flex: 0 0 auto;
                width: 100%;
                max-width: var(--_content-max-width);
            }

            :host([maxwidth="s"]) {
                --_content-max-width: var(--k-content-max-width-s);
            }
            :host([maxwidth="m"]) {
                --_content-max-width: var(--k-content-max-width-m);
            }
            :host([maxwidth="l"]) {
                --_content-max-width: var(--k-content-max-width-l);
            }
            :host([maxwidth="xl"]) {
                --_content-max-width: var(--k-content-max-width-xl);
            }
            :host([maxwidth="full"]) {
                --_content-max-width: none;
            }
            :host([maxwidth="shrink"]) {
                --_content-max-width: 100%;
            }
            :host([maxwidth="shrink"]) [part="container"] {
                width: fit-content;
            }

            /* Auto margins, not justify-content: content taller than the host would be cut off at the top. */
            :host([layout="center"]) [part="container"] {
                margin-block: auto;
            }
            :host([layout="hero"])::before {
                content: "";
                flex: 0 0 12.5%;
            }
            :host([layout="fill"]) [part="container"] {
                flex: 1 0 auto;
            }
            :host([layout="stretch"]) [part="container"] {
                flex: 1 1 0;
                min-height: 0;
            }
            :host([layout="document"]) {
                overflow: visible;
                min-height: auto;
            }
        }
    `,
];
