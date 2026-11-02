import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                --popover-offset: var(--k-popover-offset);
                --popover-padding: var(--k-popover-padding);
                display: contents;
            }
            .surface {
                inset: auto;
                margin: 0;
                /* Resolve the offset and the shadow's reach to pixels for placing the surface; scroll margin has no visual effect. */
                scroll-margin-top: var(--popover-offset);
                scroll-margin-bottom: calc(-1 * var(--k-blend-clip-path-size));
                padding: var(--popover-padding);
                overflow: visible;
                color: inherit;
                background: var(--k-color-background);
                border: var(--k-border-width) solid var(--k-color-border);
                border-radius: var(--k-border-radius);
                box-shadow: var(--k-blend-box-shadow);
            }
        }
    `,
];
