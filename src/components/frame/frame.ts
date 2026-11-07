import { html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { styles } from "./frame.styles.ts";

export const FRAME_SPACINGS = [
    "none",
    "line",
    "control",
    "card",
    "panel",
    "article",
    "s",
    "m",
    "l",
    "xl",
    "2xl",
] as const;
export type FrameSpacing = (typeof FRAME_SPACINGS)[number];
export const FRAME_TEMPLATES = ["panel", "card", "button-container", "chip-container"] as const;
export type FrameTemplate = (typeof FRAME_TEMPLATES)[number];
export const FRAME_FLEXES = ["column", "row", "column-wrap", "row-wrap", "responsive"] as const;
export type FrameFlex = (typeof FRAME_FLEXES)[number];
export const FRAME_GRIDS = [
    "fill-2",
    "fill-2-collapsible",
    "fill-3",
    "fill-3-collapsible",
    "fill-4",
    "fill-4-collapsible",
] as const;
export type FrameGrid = (typeof FRAME_GRIDS)[number];
export const FRAME_JUSTIFIES = ["start", "end", "center", "space-between", "space-around"] as const;
export type FrameJustify = (typeof FRAME_JUSTIFIES)[number];
export const FRAME_ALIGNS = ["start", "end", "center", "stretch"] as const;
export type FrameAlign = (typeof FRAME_ALIGNS)[number];
export const FRAME_BORDERS = ["none", "control", "card", "panel"] as const;
export type FrameBorder = (typeof FRAME_BORDERS)[number];
export const FRAME_RADII = ["none", "default", "card", "panel"] as const;
export type FrameRadius = (typeof FRAME_RADII)[number];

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
