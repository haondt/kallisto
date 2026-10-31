import { html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { unsafeSVG } from "lit/directives/unsafe-svg.js";
import { KallistoElement } from "../../core/base/element.ts";
import { styles } from "./icon.styles.ts";
import { lookupIcon } from "./icons.ts";

export const ICON_SIZES = ["s", "m", "l", "xl"] as const;
export type IconSize = (typeof ICON_SIZES)[number];

/**
 * A Lucide-style SVG icon, by name. A few icons are built in; the rest are fetched from the icon base
 * (`<meta name="k-icon-base" content="…">` or `configureIcons`), which must be a trusted, same-owner location.
 * Icons are decorative unless given a `label`.
 */
@customElement("k-icon")
export class KIcon extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true }) accessor name = "";
    @property({ reflect: true }) accessor size: IconSize = "m";
    /** Accessible name. Without one the icon is hidden from assistive technology. */
    @property() accessor label: string | null = null;

    @state() accessor svg = "";

    protected override willUpdate(changed: Map<PropertyKey, unknown>) {
        if (!changed.has("name")) return;
        const name = this.name;
        const found = lookupIcon(name);
        if (found === null || typeof found === "string") {
            this.svg = found ?? "";
            return;
        }
        this.svg = "";
        found.then((svg) => {
            if (this.name === name) this.svg = svg ?? "";
        });
    }

    protected override render() {
        return html`<span
            part="icon"
            role=${this.label ? "img" : nothing}
            aria-label=${this.label || nothing}
            aria-hidden=${this.label ? nothing : "true"}
            >${unsafeSVG(this.svg)}</span
        >`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-icon": KIcon;
    }
}
