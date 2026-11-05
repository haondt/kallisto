import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: flex;
                align-items: center;
                gap: var(--k-line-spacing);
                flex-shrink: 0;
                width: 100%;
                max-width: var(--hr-max-width);
                --hr-line-min-width: var(--k-hr-line-min-width);
                --hr-color: var(--k-color-border);
            }
            .line {
                flex: 1 1 0;
                min-width: var(--hr-line-min-width);
                height: var(--k-border-width);
                background: var(--hr-color);
            }
            .label {
                min-width: 0;
                color: var(--hr-color);
            }
            :host([color="text-strong"]) {
                --hr-color: var(--k-color-text-strong);
            }
            :host([color="text"]) {
                --hr-color: var(--k-color-text);
            }
            :host([color="text-weak"]) {
                --hr-color: var(--k-color-text-weak);
            }
            :host([color="primary"]) {
                --hr-color: var(--k-color-primary);
            }
            :host([color="accent"]) {
                --hr-color: var(--k-color-accent);
            }
            :host([color="danger"]) {
                --hr-color: var(--k-color-danger);
            }
            :host([color="success"]) {
                --hr-color: var(--k-color-success);
            }
            :host([color="secret"]) {
                --hr-color: var(--k-color-secret);
            }
            :host([maxwidth="shrink"]) {
                width: fit-content;
                max-width: 100%;
            }
            :host([maxwidth="s"]) {
                --hr-max-width: var(--k-hr-max-width-s);
            }
            :host([maxwidth="m"]) {
                --hr-max-width: var(--k-hr-max-width-m);
            }
            :host([maxwidth="l"]) {
                --hr-max-width: var(--k-hr-max-width-l);
            }
            :host([maxwidth="xl"]) {
                --hr-max-width: var(--k-hr-max-width-xl);
            }
            :host([maxwidth="full"]) {
                --hr-max-width: none;
            }
            :host([hidden]) {
                display: none;
            }
            :host([spacing="none"]) {
                margin-block: 0;
            }
            :host([spacing="line"]) {
                margin-block: var(--k-line-spacing);
            }
            :host([spacing="card"]) {
                margin-block: var(--k-card-spacing);
            }
            :host([spacing="panel"]) {
                margin-block: var(--k-panel-spacing);
            }
            :host([spacing="s"]) {
                margin-block: calc(var(--k-spacing-multiplier-s) * var(--k-spacing-base));
            }
            :host([spacing="m"]) {
                margin-block: calc(var(--k-spacing-multiplier-m) * var(--k-spacing-base));
            }
            :host([spacing="l"]) {
                margin-block: calc(var(--k-spacing-multiplier-l) * var(--k-spacing-base));
            }
            :host([spacing="xl"]) {
                margin-block: calc(var(--k-spacing-multiplier-xl) * var(--k-spacing-base));
            }
        }
    `,
];
