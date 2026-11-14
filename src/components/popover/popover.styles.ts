import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                --_popover-offset: var(--k-popover-offset);
                display: contents;
            }
            .surface {
                inset: auto;
                margin: 0;
                /* Resolve the offset and the shadow's reach to pixels for placing the surface; scroll margin has no visual effect. */
                scroll-margin-top: var(--_popover-offset);
                scroll-margin-bottom: calc(-1 * var(--k-blend-clip-path-size));
                overflow: visible;
                color: inherit;
                background: var(--k-color-background);
                box-shadow: var(--k-blend-box-shadow);
            }
            :host([nofade]) .surface {
                box-shadow: none;
            }
        }
    `,
];
