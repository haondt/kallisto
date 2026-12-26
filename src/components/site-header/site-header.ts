import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { DeviceController } from "../../core/responsive/device.ts";
import { styles } from "./site-header.styles.ts";
import { K_SITE_HEADER } from "./site-header.tag.ts";

/**
 * The bar across the top of a site: a brand, a growing middle, and an end. The `brand` text is styled as a brand
 * name. To show a logo or a link instead, slot it as the brand, and it keeps its own look.
 *
 * @slot brand - custom brand content, instead of the `brand` text
 * @slot middle - fills the space between the brand and the end, laid out in a row from the start
 * @slot end - the end of the bar, laid out in a row
 */
@customElement(K_SITE_HEADER)
export class KSiteHeader extends KallistoElement {
    static override styles = styles;

    /** The brand name, shown in the brand style. */
    @property() accessor brand = "";

    constructor() {
        super();
        new DeviceController(this);
    }

    protected override render() {
        return html`
            <div part="brand" class="brand">
                <slot name="brand">${this.brand ? html`<span class="brand-text">${this.brand}</span>` : nothing}</slot>
            </div>
            <k-lite-frame part="middle" class="middle" flex="row" justify="start" align="center" gap="line">
                <slot name="middle"></slot>
            </k-lite-frame>
            <k-lite-frame part="end" class="end" flex="row" align="center" gap="line">
                <slot name="end"></slot>
            </k-lite-frame>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_SITE_HEADER]: KSiteHeader;
    }
}
