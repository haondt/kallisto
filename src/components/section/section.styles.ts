import { css, unsafeCSS } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { INHERIT_TYPOGRAPHY } from "../../core/base/styles.ts";
import { DEVICES } from "../../core/responsive/devices.ts";
import { STICKY_BARS_HEIGHT } from "../../core/scroll/offset.ts";
import { LITE_FRAME_STYLES } from "../frame/frame.lite.ts";

const desktop = unsafeCSS(`:state(${DEVICES.desktop})`);
const mobile = unsafeCSS(`:state(${DEVICES.mobile})`);

const line = css`
    padding-left: var(--k-card-spacing);
    border-left: var(--k-border-width) solid var(--k-color-border);
    margin-left: var(--_section-line-offset, 0px);
`;

export const styles = [
    KallistoElement.styles,
    LITE_FRAME_STYLES,
    css`
        @layer k-component {
            :host {
                --_section-line-offset: initial;
                --_section-scroll-margin: var(--k-section-scroll-margin);
                ${INHERIT_TYPOGRAPHY}
                display: flex;
                flex-direction: column;
                gap: var(--k-line-spacing);
                scroll-margin-top: calc(var(--_section-scroll-margin) + var(${unsafeCSS(STICKY_BARS_HEIGHT)}, 0px));
                --_section-title: var(--k-color-subtitle);
                --_section-font-size: var(--k-subtitle-font-size);
                --_section-font-weight: var(--k-subtitle-font-weight);
                --_section-icon-size: var(--_section-font-size);
                --_section-chevron-offset: calc((var(--_section-icon-size) - var(--k-border-width)) / 2);
            }
            :host([variant="title"]) {
                --_section-title: var(--k-color-title);
                --_section-font-size: var(--k-title-font-size);
                --_section-font-weight: var(--k-title-font-weight);
            }
            :host([variant="label"]) {
                --_section-title: var(--k-color-label);
                --_section-font-size: var(--k-label-font-size);
                --_section-font-weight: var(--k-label-font-weight);
            }
            :host([color="text-strong"]) {
                --_section-title: var(--k-color-text-strong);
            }
            :host([color="text"]) {
                --_section-title: var(--k-color-text);
            }
            :host([color="text-weak"]) {
                --_section-title: var(--k-color-text-weak);
            }
            :host([color="primary"]) {
                --_section-title: var(--k-color-primary);
            }
            :host([color="accent"]) {
                --_section-title: var(--k-color-accent);
            }
            :host([color="danger"]) {
                --_section-title: var(--k-color-danger);
            }
            :host([color="success"]) {
                --_section-title: var(--k-color-success);
            }
            :host([color="warning"]) {
                --_section-title: var(--k-color-warning);
            }
            :host([color="secret"]) {
                --_section-title: var(--k-color-secret);
            }

            .header {
                display: flex;
                align-items: center;
                gap: var(--k-line-spacing);
                width: 100%;
                font-size: var(--_section-font-size);
                font-weight: var(--_section-font-weight);
                color: var(--_section-title);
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
            .link {
                display: inline-flex;
                color: var(--k-color-accent);
            }
            .link:focus-visible {
                outline: var(--k-border-focus-width) solid var(--k-color-primary);
                outline-offset: 2px;
            }
            :host(${desktop}) .link {
                opacity: 0;
            }
            :host(${desktop}) .header:hover .link,
            :host(${desktop}) .link:focus-visible {
                opacity: 1;
            }
            k-icon {
                --_icon-size: var(--_section-icon-size);
                flex-shrink: 0;
                transition: transform 0.1s ease-out;
            }
            :host([collapsed]) .toggle k-icon {
                transform: rotate(-90deg);
            }
            :host([indent]) .content {
                ${line}
            }
            :host([indent\\:desktop]${desktop}) .content {
                ${line}
            }
            :host([indent\\:mobile]${mobile}) .content {
                ${line}
            }
            /* Centres the line under the chevron. */
            :host([collapsible]) {
                --_section-line-offset: var(--_section-chevron-offset);
            }
        }
    `,
];
