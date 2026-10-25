import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base-element.ts";
import "../hr/hr.ts";
import { styles } from "./sidebar-hr.styles.ts";

/** A divider for a `k-sidebar`: a `k-hr` with card spacing above and below. */
@customElement("k-sidebar-hr")
export class KSidebarHr extends KallistoElement {
    static override styles = styles;

    protected override render() {
        return html`<k-hr part="hr" spacing="card"></k-hr>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-sidebar-hr": KSidebarHr;
    }
}
