import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { DeviceController } from "../../core/responsive/device.ts";
import { styles } from "./frame.styles.ts";
import { K_FRAME } from "./tag.ts";

export const FRAME_SPACINGS = {
    none: "none",
    line: "line",
    control: "control",
    card: "card",
    panel: "panel",
    article: "article",
    s: "s",
    m: "m",
    l: "l",
    xl: "xl",
    twoxl: "2xl",
} as const;
export type FrameSpacing = (typeof FRAME_SPACINGS)[keyof typeof FRAME_SPACINGS];
export const FRAME_TEMPLATES = {
    panel: "panel",
    card: "card",
    buttonContainer: "button-container",
    chipContainer: "chip-container",
} as const;
export type FrameTemplate = (typeof FRAME_TEMPLATES)[keyof typeof FRAME_TEMPLATES];
export const FRAME_FLEXES = {
    column: "column",
    row: "row",
    columnWrap: "column-wrap",
    rowWrap: "row-wrap",
    responsive: "responsive",
} as const;
export type FrameFlex = (typeof FRAME_FLEXES)[keyof typeof FRAME_FLEXES];
export const FRAME_GRIDS = {
    two: "2",
    twoCollapsible: "2-collapsible",
    three: "3",
    threeCollapsible: "3-collapsible",
    four: "4",
    fourCollapsible: "4-collapsible",
    fillTwo: "fill-2",
    fillTwoCollapsible: "fill-2-collapsible",
    fillThree: "fill-3",
    fillThreeCollapsible: "fill-3-collapsible",
    fillFour: "fill-4",
    fillFourCollapsible: "fill-4-collapsible",
} as const;
export type FrameGrid = (typeof FRAME_GRIDS)[keyof typeof FRAME_GRIDS];
export const FRAME_JUSTIFIES = {
    start: "start",
    end: "end",
    center: "center",
    spaceBetween: "space-between",
    spaceAround: "space-around",
} as const;
export type FrameJustify = (typeof FRAME_JUSTIFIES)[keyof typeof FRAME_JUSTIFIES];
export const FRAME_ALIGNS = { start: "start", end: "end", center: "center", stretch: "stretch" } as const;
export type FrameAlign = (typeof FRAME_ALIGNS)[keyof typeof FRAME_ALIGNS];
export const FRAME_BORDERS = { none: "none", control: "control", card: "card", panel: "panel" } as const;
export type FrameBorder = (typeof FRAME_BORDERS)[keyof typeof FRAME_BORDERS];
export const FRAME_RADII = { none: "none", default: "default", card: "card", panel: "panel" } as const;
export type FrameRadius = (typeof FRAME_RADII)[keyof typeof FRAME_RADII];

/**
 * Layout box: flex or grid, spacing, border. A template sets defaults that the other attributes override.
 *
 * @slot - the content
 */
@customElement(K_FRAME)
export class KFrame extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true, emptyMeansOmitted: true }) accessor template: FrameTemplate | null = null;
    @property({ reflect: true, emptyMeansOmitted: true }) accessor flex: FrameFlex | null = null;
    @property({ reflect: true, emptyMeansOmitted: true }) accessor grid: FrameGrid | null = null;
    @property({ reflect: true, emptyMeansOmitted: true }) accessor justify: FrameJustify | null = null;
    @property({ reflect: true, emptyMeansOmitted: true }) accessor align: FrameAlign | null = null;
    @property({ reflect: true, emptyMeansOmitted: true }) accessor gap: FrameSpacing | null = null;
    @property({ reflect: true, emptyMeansOmitted: true }) accessor padding: FrameSpacing | null = null;
    /** Sets both gap and padding. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor spacing: FrameSpacing | null = null;
    @property({ reflect: true, emptyMeansOmitted: true }) accessor border: FrameBorder | null = null;
    /** Defaults to the border's radius. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor radius: FrameRadius | null = null;
    @property({ type: Boolean, reflect: true }) accessor clickable = false;

    constructor() {
        super();
        new DeviceController(this);
    }

    protected override render() {
        return html`<slot></slot>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_FRAME]: KFrame;
    }
}
