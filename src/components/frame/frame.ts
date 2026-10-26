import { html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { styles } from "./frame.styles.ts";

export const frameSpacings = ["none", "line", "card", "panel", "article", "s", "m", "l", "xl", "2xl"] as const;
export type FrameSpacing = (typeof frameSpacings)[number];
export const frameTemplates = ["panel", "card", "button-container", "chip-container"] as const;
export type FrameTemplate = (typeof frameTemplates)[number];
export const frameFlexes = ["column", "row", "column-wrap", "row-wrap", "responsive"] as const;
export type FrameFlex = (typeof frameFlexes)[number];
export const frameGrids = ["fill-two", "collapsible-fill-two"] as const;
export type FrameGrid = (typeof frameGrids)[number];
export const frameJustifies = ["start", "end", "center", "space-between", "space-around"] as const;
export type FrameJustify = (typeof frameJustifies)[number];
export const frameAligns = ["start", "end", "center", "stretch"] as const;
export type FrameAlign = (typeof frameAligns)[number];
export const frameBorders = ["none", "card", "panel"] as const;
export type FrameBorder = (typeof frameBorders)[number];
export const frameRadii = ["none", "default", "card", "panel"] as const;
export type FrameRadius = (typeof frameRadii)[number];

/**
 * Layout box: flex or grid, spacing, border. A template sets defaults that the other attributes override.
 *
 * @slot - the content
 */
@customElement("k-frame")
export class KFrame extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true }) accessor template: FrameTemplate | null = null;
    @property({ reflect: true }) accessor flex: FrameFlex | null = null;
    @property({ reflect: true }) accessor grid: FrameGrid | null = null;
    @property({ reflect: true }) accessor justify: FrameJustify | null = null;
    @property({ reflect: true }) accessor align: FrameAlign | null = null;
    @property({ reflect: true }) accessor gap: FrameSpacing | null = null;
    @property({ reflect: true }) accessor padding: FrameSpacing | null = null;
    /** Sets both gap and padding. */
    @property({ reflect: true }) accessor spacing: FrameSpacing | null = null;
    @property({ reflect: true }) accessor border: FrameBorder | null = null;
    /** Defaults to the border's radius. */
    @property({ reflect: true }) accessor radius: FrameRadius | null = null;
    @property({ type: Boolean, reflect: true }) accessor clickable = false;

    protected override render() {
        return html`<slot></slot>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-frame": KFrame;
    }
}
