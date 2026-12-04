import { css, unsafeCSS } from "lit";
import { BREAKPOINTS } from "../../core/responsive/breakpoints.ts";

/**
 * The CSS-only version of `k-frame`: the rules for `k-lite-frame`, which is never registered. A later rule wins:
 * spacing, then template defaults, then the explicit attributes. `kallisto.lite-frame.css` is made from it, in
 * `@layer kallisto`.
 */
export const LITE_FRAME_CSS = `:where(k-lite-frame) {
    --_frame-border-color: initial;
    --_frame-radius: initial;
    display: block;
    min-width: 0;
    font: inherit;
    color: inherit;
    box-sizing: border-box;
    border-radius: var(--_frame-radius);
}
:where(k-lite-frame) > *,
:where(k-lite-frame) > slot::slotted(*) {
    margin: 0;
}
k-lite-frame[spacing="none"] {
    gap: 0;
    padding: 0;
}
k-lite-frame[spacing="line"] {
    gap: var(--k-line-spacing);
    padding: var(--k-line-spacing);
}
k-lite-frame[spacing="control"] {
    gap: var(--k-line-spacing);
    padding-inline: var(--k-control-padding-x);
}
k-lite-frame[spacing="card"] {
    gap: var(--k-card-spacing);
    padding: var(--k-card-spacing);
}
k-lite-frame[spacing="panel"] {
    gap: var(--k-panel-spacing);
    padding: var(--k-panel-spacing);
}
k-lite-frame[spacing="article"] {
    gap: var(--k-panel-spacing);
    padding: var(--k-card-spacing) var(--k-card-spacing) var(--k-article-end-spacing);
}
k-lite-frame[spacing="s"] {
    gap: calc(var(--k-spacing-multiplier-s) * var(--k-spacing-base));
    padding: calc(var(--k-spacing-multiplier-s) * var(--k-spacing-base));
}
k-lite-frame[spacing="m"] {
    gap: calc(var(--k-spacing-multiplier-m) * var(--k-spacing-base));
    padding: calc(var(--k-spacing-multiplier-m) * var(--k-spacing-base));
}
k-lite-frame[spacing="l"] {
    gap: calc(var(--k-spacing-multiplier-l) * var(--k-spacing-base));
    padding: calc(var(--k-spacing-multiplier-l) * var(--k-spacing-base));
}
k-lite-frame[spacing="xl"] {
    gap: calc(var(--k-spacing-multiplier-xl) * var(--k-spacing-base));
    padding: calc(var(--k-spacing-multiplier-xl) * var(--k-spacing-base));
}
k-lite-frame[spacing="2xl"] {
    gap: calc(var(--k-spacing-multiplier-2xl) * var(--k-spacing-base));
    padding: calc(var(--k-spacing-multiplier-2xl) * var(--k-spacing-base));
}
k-lite-frame[template="panel"] {
    gap: var(--k-panel-spacing);
    padding: var(--k-panel-spacing);
    border: var(--k-border-width) solid var(--_frame-border-color, var(--k-color-border));
    --_frame-radius: var(--k-panel-border-radius);
}
k-lite-frame[template="card"] {
    gap: var(--k-card-spacing);
    padding: var(--k-card-spacing);
    border: var(--k-border-width) solid var(--_frame-border-color, var(--k-color-border));
    --_frame-radius: var(--k-card-border-radius);
}
k-lite-frame[template="button-container"] {
    display: flex;
    flex-flow: row wrap;
    justify-content: flex-end;
    align-items: center;
    gap: var(--k-line-spacing);
}
k-lite-frame[template="chip-container"] {
    display: flex;
    flex-flow: row wrap;
    align-items: center;
    gap: var(--k-line-spacing);
}
k-lite-frame[border="none"] {
    border: 0;
}
k-lite-frame:is([border="control"], [border="card"], [border="panel"]) {
    border: var(--k-border-width) solid var(--_frame-border-color, var(--k-color-border));
}
k-lite-frame[border="control"] {
    --_frame-radius: var(--k-border-radius);
}
k-lite-frame[border="card"] {
    --_frame-radius: var(--k-card-border-radius);
}
k-lite-frame[border="panel"] {
    --_frame-radius: var(--k-panel-border-radius);
}
k-lite-frame[radius="none"] {
    --_frame-radius: 0;
}
k-lite-frame[radius="default"] {
    --_frame-radius: var(--k-border-radius);
}
k-lite-frame[radius="card"] {
    --_frame-radius: var(--k-card-border-radius);
}
k-lite-frame[radius="panel"] {
    --_frame-radius: var(--k-panel-border-radius);
}
k-lite-frame[gap="none"] {
    gap: 0;
}
k-lite-frame[gap="line"] {
    gap: var(--k-line-spacing);
}
k-lite-frame[gap="control"] {
    gap: var(--k-line-spacing);
}
k-lite-frame[gap="card"] {
    gap: var(--k-card-spacing);
}
k-lite-frame[gap="panel"] {
    gap: var(--k-panel-spacing);
}
k-lite-frame[gap="article"] {
    gap: var(--k-panel-spacing);
}
k-lite-frame[gap="s"] {
    gap: calc(var(--k-spacing-multiplier-s) * var(--k-spacing-base));
}
k-lite-frame[gap="m"] {
    gap: calc(var(--k-spacing-multiplier-m) * var(--k-spacing-base));
}
k-lite-frame[gap="l"] {
    gap: calc(var(--k-spacing-multiplier-l) * var(--k-spacing-base));
}
k-lite-frame[gap="xl"] {
    gap: calc(var(--k-spacing-multiplier-xl) * var(--k-spacing-base));
}
k-lite-frame[gap="2xl"] {
    gap: calc(var(--k-spacing-multiplier-2xl) * var(--k-spacing-base));
}
k-lite-frame[padding="none"] {
    padding: 0;
}
k-lite-frame[padding="line"] {
    padding: var(--k-line-spacing);
}
k-lite-frame[padding="control"] {
    padding-inline: var(--k-control-padding-x);
}
k-lite-frame[padding="card"] {
    padding: var(--k-card-spacing);
}
k-lite-frame[padding="panel"] {
    padding: var(--k-panel-spacing);
}
k-lite-frame[padding="article"] {
    padding: var(--k-card-spacing) var(--k-card-spacing) var(--k-article-end-spacing);
}
k-lite-frame[padding="s"] {
    padding: calc(var(--k-spacing-multiplier-s) * var(--k-spacing-base));
}
k-lite-frame[padding="m"] {
    padding: calc(var(--k-spacing-multiplier-m) * var(--k-spacing-base));
}
k-lite-frame[padding="l"] {
    padding: calc(var(--k-spacing-multiplier-l) * var(--k-spacing-base));
}
k-lite-frame[padding="xl"] {
    padding: calc(var(--k-spacing-multiplier-xl) * var(--k-spacing-base));
}
k-lite-frame[padding="2xl"] {
    padding: calc(var(--k-spacing-multiplier-2xl) * var(--k-spacing-base));
}
k-lite-frame[flex] {
    display: flex;
}
k-lite-frame[flex="column"] {
    flex-flow: column nowrap;
}
k-lite-frame[flex="row"] {
    flex-flow: row nowrap;
}
k-lite-frame[flex="column-wrap"] {
    flex-flow: column wrap;
}
k-lite-frame[flex="row-wrap"] {
    flex-flow: row wrap;
}
k-lite-frame[flex="responsive"] {
    flex-flow: row nowrap;
}
k-lite-frame[flex="responsive"][device="mobile"] {
    flex-direction: column;
}
k-lite-frame[grid] {
    display: grid;
}
k-lite-frame:is([grid="fill-2"], [grid="fill-2-collapsible"]) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
}
k-lite-frame:is([grid="fill-3"], [grid="fill-3-collapsible"]) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
}
k-lite-frame:is([grid="fill-4"], [grid="fill-4-collapsible"]) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
}
k-lite-frame:is([grid="2"], [grid="2-collapsible"]) {
    grid-template-columns: max-content minmax(0, 1fr);
}
k-lite-frame:is([grid="3"], [grid="3-collapsible"]) {
    grid-template-columns: repeat(2, max-content) minmax(0, 1fr);
}
k-lite-frame:is([grid="4"], [grid="4-collapsible"]) {
    grid-template-columns: repeat(3, max-content) minmax(0, 1fr);
}
k-lite-frame[justify="start"] {
    justify-content: flex-start;
}
k-lite-frame[justify="end"] {
    justify-content: flex-end;
}
k-lite-frame[justify="center"] {
    justify-content: center;
}
k-lite-frame[justify="space-between"] {
    justify-content: space-between;
}
k-lite-frame[justify="space-around"] {
    justify-content: space-around;
}
k-lite-frame[align="start"] {
    align-items: flex-start;
}
k-lite-frame[align="end"] {
    align-items: flex-end;
}
k-lite-frame[align="center"] {
    align-items: center;
}
k-lite-frame[align="stretch"] {
    align-items: stretch;
}
k-lite-frame[clickable] {
    cursor: pointer;
    transition: border-color var(--k-hover-transition-duration-leave) var(--k-hover-transition-timing);
}
k-lite-frame[clickable]:hover {
    --_frame-border-color: var(--k-color-accent);
    transition-duration: var(--k-hover-transition-duration-enter);
}

@media screen and ${BREAKPOINTS.mobile} {
    k-lite-frame[flex="responsive"]:not([device="desktop"]) {
        flex-direction: column;
    }
}

@media screen and ${BREAKPOINTS["lte-s"]} {
    k-lite-frame:is([grid="fill-2-collapsible"], [grid="fill-3-collapsible"], [grid="fill-4-collapsible"], [grid="2-collapsible"], [grid="3-collapsible"], [grid="4-collapsible"]) {
        grid-template-columns: minmax(0, 1fr);
    }
}
`;

/**
 * The rules for a component that renders a `k-lite-frame` in its shadow root. They are in the layer of the component's
 * own styles, so that its styles win by coming after them.
 */
export const LITE_FRAME_STYLES = css`
    @layer k-component {
        ${unsafeCSS(LITE_FRAME_CSS)}
    }
`;
