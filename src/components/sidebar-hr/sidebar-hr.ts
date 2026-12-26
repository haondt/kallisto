import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import "../hr/hr.ts";
import { styles } from "./sidebar-hr.styles.ts";
import { K_SIDEBAR_HR } from "./sidebar-hr.tag.ts";

/** A divider for a `k-sidebar`. */
@customElement(K_SIDEBAR_HR)
export class KSidebarHr extends KallistoElement {
    static override styles = styles;

    protected override render() {
        return html`<k-hr part="hr"></k-hr>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_SIDEBAR_HR]: KSidebarHr;
    }
}
