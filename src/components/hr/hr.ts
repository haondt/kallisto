import { customElement, property } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { styles } from "./hr.styles.ts";

export const HR_SPACINGS = ["none", "line", "card", "panel", "s", "m", "l", "xl"] as const;
export type HrSpacing = (typeof HR_SPACINGS)[number];

/** A horizontal divider line. */
@customElement("k-hr")
export class KHr extends KallistoElement {
    static override styles = styles;

    /** Space above and below the line. In a flex container with a gap, it adds to the gap. */
    @property({ reflect: true }) accessor spacing: HrSpacing | null = null;

    override connectedCallback() {
        super.connectedCallback();
        if (!this.hasAttribute("role")) this.setAttribute("role", "separator");
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-hr": KHr;
    }
}
