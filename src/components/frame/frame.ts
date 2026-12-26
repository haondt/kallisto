import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { DeviceController } from "../../core/responsive/device.ts";
import type {
    FrameAlign,
    FrameBorder,
    FrameFlex,
    FrameGrid,
    FrameJustify,
    FrameRadius,
    FrameSpacing,
    FrameTemplate,
} from "./frame.spec.ts";
import { styles } from "./frame.styles.ts";
import { K_FRAME } from "./frame.tag.ts";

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
