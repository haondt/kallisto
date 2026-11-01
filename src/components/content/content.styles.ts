import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { INHERIT_TYPOGRAPHY } from "../../core/base/styles.ts";
import { fade } from "../../core/scroll/edge-fade.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                ${INHERIT_TYPOGRAPHY}
                display: flex;
                flex-direction: column;
                align-items: center;
                flex: 1 1 auto;
                min-height: 0;
                width: 100%;
                overflow: auto;
            }
            ${fade(":host([data-fading])")}
            [part="container"] {
                flex: 0 0 auto;
                width: 100%;
                max-width: var(--content-max-width);
            }

            :host([max-width="s"]) {
                --content-max-width: var(--k-content-width-s);
            }
            :host([max-width="m"]) {
                --content-max-width: var(--k-content-width-m);
            }
            :host([max-width="l"]) {
                --content-max-width: var(--k-content-width-l);
            }
            :host([max-width="xl"]) {
                --content-max-width: var(--k-content-width-xl);
            }
            :host([max-width="full"]) {
                --content-max-width: none;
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
        }
    `,
];
