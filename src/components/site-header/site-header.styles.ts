import { css, unsafeCSS } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { BREAKPOINTS } from "../../core/responsive/breakpoints.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: flex;
                align-items: center;
                gap: var(--k-card-spacing);
                padding: var(--k-card-spacing);
                --_site-header-brand-size: var(--k-brand-font-size);
            }
            .brand {
                flex-shrink: 0;
            }
            .brand-text {
                font-size: var(--_site-header-brand-size);
                font-weight: var(--k-brand-font-weight);
                color: var(--k-color-primary);
                text-transform: uppercase;
                white-space: nowrap;
            }
            .middle {
                flex: 1;
                min-width: 0;
            }
            .end {
                flex-shrink: 0;
            }
            @media screen and ${unsafeCSS(BREAKPOINTS.mobile)} {
                :host {
                    padding: var(--k-line-spacing);
                    --_site-header-brand-size: var(--k-text-font-size);
                }
            }
        }
    `,
];
