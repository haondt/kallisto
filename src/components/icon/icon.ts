import { html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { unsafeSVG } from "lit/directives/unsafe-svg.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { styles } from "./icon.styles.ts";
import { K_ICON } from "./icon.tag.ts";
import { tryGetIcon } from "./icons.ts";

export const ICON_SIZES = { s: "s", m: "m", l: "l", xl: "xl" } as const;
export type IconSize = (typeof ICON_SIZES)[keyof typeof ICON_SIZES];

/**
 * An SVG icon, by name. A few icons are built in; the rest are fetched from the icon base
 * (`<meta name="kallisto-config" data-k-icon="base=…">` or `configure`), which must be a trusted, same-owner location.
 * It is hidden from assistive technology, so the element it is in needs an accessible name of its own.
 */
@customElement(K_ICON)
export class KIcon extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true }) accessor name = "";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor size: IconSize = "m";

    @state() accessor svg = "";

    protected override willUpdate(changed: Map<PropertyKey, unknown>) {
        if (!changed.has("name")) return;
        const name = this.name;
        tryGetIcon(name).then((svg) => {
            this.svg = svg === null || this.name !== name ? "" : svg;
        });
    }

    protected override render() {
        return html`<span part="icon" aria-hidden="true">${unsafeSVG(this.svg)}</span>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_ICON]: KIcon;
    }
}
