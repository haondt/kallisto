import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import "../hr/hr.ts";
import { styles } from "./menu-hr.styles.ts";

/** A divider for a `k-menu`: a `k-hr` inset from the menu's edges. */
@customElement("k-menu-hr")
export class KMenuHr extends KallistoElement {
    static override styles = styles;

    protected override render() {
        return html`<k-hr part="hr"></k-hr>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-menu-hr": KMenuHr;
    }
}
