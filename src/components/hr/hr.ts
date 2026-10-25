import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base-element.ts";
import { styles } from "./hr.styles.ts";

/** A horizontal divider line. */
@customElement("k-hr")
export class KHr extends KallistoElement {
    static override styles = styles;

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
