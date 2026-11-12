import { css, unsafeCSS } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { INHERIT_TYPOGRAPHY } from "../../core/base/styles.ts";
import { BREAKPOINTS } from "../../core/responsive/breakpoints.ts";

const line = css`
    padding-left: var(--k-card-spacing);
    border-left: var(--k-border-width) solid var(--k-color-border);
    margin-left: var(--section-line-offset, 0px);
`;

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                ${INHERIT_TYPOGRAPHY}
                display: flex;
                flex-direction: column;
                gap: var(--k-line-spacing);
                --section-title: var(--k-color-subtitle);
                --section-font-size: var(--k-subtitle-font-size);
                --section-font-weight: var(--k-subtitle-font-weight);
                --section-icon-size: var(--section-font-size);
                --section-chevron-offset: calc((var(--section-icon-size) - var(--k-border-width)) / 2);
            }
            :host([variant="title"]) {
                --section-title: var(--k-color-title);
                --section-font-size: var(--k-title-font-size);
                --section-font-weight: var(--k-title-font-weight);
            }
            :host([variant="label"]) {
                --section-title: var(--k-color-label);
                --section-font-size: var(--k-label-font-size);
                --section-font-weight: var(--k-label-font-weight);
            }
            :host([hidden]) {
                display: none;
            }
            :host([color="text-strong"]) {
                --section-title: var(--k-color-text-strong);
            }
            :host([color="text"]) {
                --section-title: var(--k-color-text);
            }
            :host([color="text-weak"]) {
                --section-title: var(--k-color-text-weak);
            }
            :host([color="primary"]) {
                --section-title: var(--k-color-primary);
            }
            :host([color="accent"]) {
                --section-title: var(--k-color-accent);
            }
            :host([color="danger"]) {
                --section-title: var(--k-color-danger);
            }
            :host([color="success"]) {
                --section-title: var(--k-color-success);
            }
            :host([color="warning"]) {
                --section-title: var(--k-color-warning);
            }
            :host([color="secret"]) {
                --section-title: var(--k-color-secret);
            }

            .header {
                display: flex;
                align-items: center;
                gap: var(--k-line-spacing);
                width: 100%;
                font-size: var(--section-font-size);
                font-weight: var(--section-font-weight);
                color: var(--section-title);
                text-align: left;
            }
            :host([collapsible]) .header {
                cursor: pointer;
            }
            .toggle {
                display: flex;
                color: inherit;
                cursor: inherit;
            }
            .toggle:focus-visible {
                outline: var(--k-border-focus-width) solid var(--k-color-primary);
                outline-offset: 2px;
            }
            k-icon {
                --icon-size: var(--section-icon-size);
                flex-shrink: 0;
                transition: transform 0.1s ease-out;
            }
            :host([collapsed]) k-icon {
                transform: rotate(-90deg);
            }
            :host([indent]) .content {
                ${line}
            }
            @media screen and ${unsafeCSS(BREAKPOINTS.desktop)} {
                :host([indent\\:desktop]) .content {
                    ${line}
                }
            }
            @media screen and ${unsafeCSS(BREAKPOINTS.mobile)} {
                :host([indent\\:mobile]) .content {
                    ${line}
                }
            }
            /* Centres the line under the chevron. */
            :host([collapsible]) {
                --section-line-offset: var(--section-chevron-offset);
            }
        }
    `,
];
