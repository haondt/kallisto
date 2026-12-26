import { html, type PropertyValues } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { MaxWidth } from "../../core/layout.ts";
import { findHashTarget } from "../../core/location.ts";
import { EdgeFade } from "../../core/scroll/edge-fade.ts";
import { styles } from "./content.styles.ts";
import { K_CONTENT } from "./content.tag.ts";

export const CONTENT_LAYOUTS = {
    top: "top",
    center: "center",
    hero: "hero",
    fill: "fill",
    stretch: "stretch",
    document: "document",
} as const;
export type ContentLayout = (typeof CONTENT_LAYOUTS)[keyof typeof CONTENT_LAYOUTS];

/**
 * Positions its content: fills its parent (a flex column) and controls the behavior of its content.
 *
 * @slot - the content
 * @csspart container - the box around the slot
 */
@customElement(K_CONTENT)
export class KContent extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true, emptyMeansOmitted: true }) accessor layout: ContentLayout = "top";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor maxWidth: MaxWidth = "m";
    /** Turns off the fade at an edge that has more to scroll to. */
    @property({ type: Boolean, reflect: true }) accessor nofade = false;

    constructor() {
        super();
        new EdgeFade(
            this,
            () => this,
            "y",
            () => !this.nofade,
        );
    }

    protected override firstUpdated(changed: PropertyValues) {
        super.firstUpdated(changed);
        // A reload scrolls to the hash in the window only, and ids that components generate don't exist until their own
        // first update.
        setTimeout(() => {
            const target = findHashTarget();
            if (target && this.contains(target)) target.scrollIntoView();
        });
    }

    protected override render() {
        return html`<div part="container"><slot></slot></div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_CONTENT]: KContent;
    }
}
