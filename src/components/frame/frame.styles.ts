import { css, unsafeCSS } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { INHERIT_TYPOGRAPHY } from "../../core/base/styles.ts";
import { BREAKPOINTS } from "../../core/responsive/breakpoints.ts";
import { DEVICES } from "../../core/responsive/devices.ts";

const lteS = unsafeCSS(BREAKPOINTS["lte-s"]);

// Later rules win, so the order is: spacing, then template defaults, then the explicit attributes.
export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                --_frame-border-color: initial;
                --_frame-radius: initial;
                ${INHERIT_TYPOGRAPHY}
                display: block;
                min-width: 0;
                border-radius: var(--_frame-radius);
            }
            /* The frame spaces its children with gap, so the browser's default margins would add to it. */
            ::slotted(*) {
                margin: 0;
            }

            :host([spacing="none"]) {
                gap: 0;
                padding: 0;
            }
            :host([spacing="line"]) {
                gap: var(--k-line-spacing);
                padding: var(--k-line-spacing);
            }
            :host([spacing="control"]) {
                gap: var(--k-line-spacing);
                padding-inline: var(--k-control-padding-x);
            }
            :host([spacing="card"]) {
                gap: var(--k-card-spacing);
                padding: var(--k-card-spacing);
            }
            :host([spacing="panel"]) {
                gap: var(--k-panel-spacing);
                padding: var(--k-panel-spacing);
            }
            :host([spacing="article"]) {
                gap: var(--k-panel-spacing);
                padding: var(--k-card-spacing) var(--k-card-spacing) var(--k-article-end-spacing);
            }
            :host([spacing="s"]) {
                gap: calc(var(--k-spacing-multiplier-s) * var(--k-spacing-base));
                padding: calc(var(--k-spacing-multiplier-s) * var(--k-spacing-base));
            }
            :host([spacing="m"]) {
                gap: calc(var(--k-spacing-multiplier-m) * var(--k-spacing-base));
                padding: calc(var(--k-spacing-multiplier-m) * var(--k-spacing-base));
            }
            :host([spacing="l"]) {
                gap: calc(var(--k-spacing-multiplier-l) * var(--k-spacing-base));
                padding: calc(var(--k-spacing-multiplier-l) * var(--k-spacing-base));
            }
            :host([spacing="xl"]) {
                gap: calc(var(--k-spacing-multiplier-xl) * var(--k-spacing-base));
                padding: calc(var(--k-spacing-multiplier-xl) * var(--k-spacing-base));
            }
            :host([spacing="2xl"]) {
                gap: calc(var(--k-spacing-multiplier-2xl) * var(--k-spacing-base));
                padding: calc(var(--k-spacing-multiplier-2xl) * var(--k-spacing-base));
            }

            :host([template="panel"]) {
                gap: var(--k-panel-spacing);
                padding: var(--k-panel-spacing);
                border: var(--k-border-width) solid var(--_frame-border-color, var(--k-color-border));
                --_frame-radius: var(--k-panel-border-radius);
            }
            :host([template="card"]) {
                gap: var(--k-card-spacing);
                padding: var(--k-card-spacing);
                border: var(--k-border-width) solid var(--_frame-border-color, var(--k-color-border));
                --_frame-radius: var(--k-card-border-radius);
            }

            /* Rows that wrap: what k-buttons and k-chips are. */
            :host([template="button-container"]) {
                display: flex;
                flex-flow: row wrap;
                justify-content: flex-end;
                align-items: center;
                gap: var(--k-line-spacing);
            }
            :host([template="chip-container"]) {
                display: flex;
                flex-flow: row wrap;
                align-items: center;
                gap: var(--k-line-spacing);
            }

            :host([border="none"]) {
                border: 0;
            }
            :host(:is([border="control"], [border="card"], [border="panel"])) {
                border: var(--k-border-width) solid var(--_frame-border-color, var(--k-color-border));
            }
            :host([border="control"]) {
                --_frame-radius: var(--k-border-radius);
            }
            :host([border="card"]) {
                --_frame-radius: var(--k-card-border-radius);
            }
            :host([border="panel"]) {
                --_frame-radius: var(--k-panel-border-radius);
            }

            :host([radius="none"]) {
                --_frame-radius: 0;
            }
            :host([radius="default"]) {
                --_frame-radius: var(--k-border-radius);
            }
            :host([radius="card"]) {
                --_frame-radius: var(--k-card-border-radius);
            }
            :host([radius="panel"]) {
                --_frame-radius: var(--k-panel-border-radius);
            }

            :host([gap="none"]) {
                gap: 0;
            }
            :host([gap="line"]) {
                gap: var(--k-line-spacing);
            }
            :host([gap="control"]) {
                gap: var(--k-line-spacing);
            }
            :host([gap="card"]) {
                gap: var(--k-card-spacing);
            }
            :host([gap="panel"]) {
                gap: var(--k-panel-spacing);
            }
            :host([gap="article"]) {
                gap: var(--k-panel-spacing);
            }
            :host([gap="s"]) {
                gap: calc(var(--k-spacing-multiplier-s) * var(--k-spacing-base));
            }
            :host([gap="m"]) {
                gap: calc(var(--k-spacing-multiplier-m) * var(--k-spacing-base));
            }
            :host([gap="l"]) {
                gap: calc(var(--k-spacing-multiplier-l) * var(--k-spacing-base));
            }
            :host([gap="xl"]) {
                gap: calc(var(--k-spacing-multiplier-xl) * var(--k-spacing-base));
            }
            :host([gap="2xl"]) {
                gap: calc(var(--k-spacing-multiplier-2xl) * var(--k-spacing-base));
            }

            :host([padding="none"]) {
                padding: 0;
            }
            :host([padding="line"]) {
                padding: var(--k-line-spacing);
            }
            :host([padding="control"]) {
                padding-inline: var(--k-control-padding-x);
            }
            :host([padding="card"]) {
                padding: var(--k-card-spacing);
            }
            :host([padding="panel"]) {
                padding: var(--k-panel-spacing);
            }
            :host([padding="article"]) {
                padding: var(--k-card-spacing) var(--k-card-spacing) var(--k-article-end-spacing);
            }
            :host([padding="s"]) {
                padding: calc(var(--k-spacing-multiplier-s) * var(--k-spacing-base));
            }
            :host([padding="m"]) {
                padding: calc(var(--k-spacing-multiplier-m) * var(--k-spacing-base));
            }
            :host([padding="l"]) {
                padding: calc(var(--k-spacing-multiplier-l) * var(--k-spacing-base));
            }
            :host([padding="xl"]) {
                padding: calc(var(--k-spacing-multiplier-xl) * var(--k-spacing-base));
            }
            :host([padding="2xl"]) {
                padding: calc(var(--k-spacing-multiplier-2xl) * var(--k-spacing-base));
            }

            :host([flex]) {
                display: flex;
            }
            :host([flex="column"]) {
                flex-flow: column nowrap;
            }
            :host([flex="row"]) {
                flex-flow: row nowrap;
            }
            :host([flex="column-wrap"]) {
                flex-flow: column wrap;
            }
            :host([flex="row-wrap"]) {
                flex-flow: row wrap;
            }
            :host([flex="responsive"]) {
                flex-flow: row nowrap;
            }
            :host([flex="responsive"]:state(${unsafeCSS(DEVICES.mobile)})) {
                flex-direction: column;
            }

            :host([grid]) {
                display: grid;
            }
            :host(:is([grid="fill-2"], [grid="fill-2-collapsible"])) {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }
            :host(:is([grid="fill-3"], [grid="fill-3-collapsible"])) {
                grid-template-columns: repeat(3, minmax(0, 1fr));
            }
            :host(:is([grid="fill-4"], [grid="fill-4-collapsible"])) {
                grid-template-columns: repeat(4, minmax(0, 1fr));
            }
            :host(:is([grid="2"], [grid="2-collapsible"])) {
                grid-template-columns: max-content minmax(0, 1fr);
            }
            :host(:is([grid="3"], [grid="3-collapsible"])) {
                grid-template-columns: repeat(2, max-content) minmax(0, 1fr);
            }
            :host(:is([grid="4"], [grid="4-collapsible"])) {
                grid-template-columns: repeat(3, max-content) minmax(0, 1fr);
            }
            @media screen and ${lteS} {
                :host(:is([grid="fill-2-collapsible"], [grid="fill-3-collapsible"], [grid="fill-4-collapsible"], [grid="2-collapsible"], [grid="3-collapsible"], [grid="4-collapsible"])) {
                    grid-template-columns: minmax(0, 1fr);
                }
            }

            :host([justify="start"]) {
                justify-content: flex-start;
            }
            :host([justify="end"]) {
                justify-content: flex-end;
            }
            :host([justify="center"]) {
                justify-content: center;
            }
            :host([justify="space-between"]) {
                justify-content: space-between;
            }
            :host([justify="space-around"]) {
                justify-content: space-around;
            }

            :host([align="start"]) {
                align-items: flex-start;
            }
            :host([align="end"]) {
                align-items: flex-end;
            }
            :host([align="center"]) {
                align-items: center;
            }
            :host([align="stretch"]) {
                align-items: stretch;
            }

            :host([clickable]) {
                cursor: pointer;
                transition: border-color var(--k-hover-transition-duration-leave) var(--k-hover-transition-timing);
            }
            :host([clickable]:hover) {
                --_frame-border-color: var(--k-color-accent);
                transition-duration: var(--k-hover-transition-duration-enter);
            }
        }
    `,
];
