import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { Color } from "../../core/colors.ts";
import type { MaxWidth } from "../../core/layout.ts";
import { styles } from "./hr.styles.ts";
import { K_HR } from "./hr.tag.ts";

export const HR_SPACINGS = {
    none: "none",
    line: "line",
    card: "card",
    panel: "panel",
    s: "s",
    m: "m",
    l: "l",
    xl: "xl",
} as const;
export type HrSpacing = (typeof HR_SPACINGS)[keyof typeof HR_SPACINGS];

/**
 * A horizontal divider line. With content, a label sits in the line.
 *
 * @slot - the label
 */
@customElement(K_HR)
export class KHr extends KallistoElement {
    static override styles = styles;

    /** Space above and below the line. In a flex container with a gap, it adds to the gap. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor spacing: HrSpacing | null = null;
    /** The colour of the line and its label. Without it, the border colour. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor color: Color | null = null;
    /** The most the line stretches. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor maxWidth: MaxWidth = "full";

    protected override render() {
        const hasLabel = this.hasDefaultSlotContent();
        return html`<span class="line"></span
            ><span class="label" ?hidden=${!hasLabel}><slot @slotchange=${() => this.requestUpdate()}></slot></span
            ><span class="line" ?hidden=${!hasLabel}></span>`;
    }

    override reconnectedCallback() {
        super.reconnectedCallback();
        this.setDefaultAttribute("role", "separator");
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_HR]: KHr;
    }
}
