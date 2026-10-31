import { html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { EdgeFade } from "../../core/scroll/edge-fade.ts";
import { styles } from "./content.styles.ts";

export const CONTENT_LAYOUTS = ["top", "center", "hero", "fill", "stretch"] as const;
export type ContentLayout = (typeof CONTENT_LAYOUTS)[number];
export const CONTENT_MAX_WIDTHS = ["s", "m", "l", "xl", "full"] as const;
export type ContentMaxWidth = (typeof CONTENT_MAX_WIDTHS)[number];

/**
 * Positions its content: fills its parent (a flex column) and controls the behavior of its content.
 *
 * @slot - the content
 * @csspart container - the box around the slot
 */
@customElement("k-content")
export class KContent extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true }) accessor layout: ContentLayout = "top";
    @property({ attribute: "max-width", reflect: true }) accessor maxWidth: ContentMaxWidth = "m";
    /** Fades the content out at an edge that has more to scroll to. */
    @property({ type: Boolean, reflect: true }) accessor fade = false;

    constructor() {
        super();
        new EdgeFade(
            this,
            () => this,
            "y",
            () => this.fade,
        );
    }

    protected override render() {
        return html`<div part="container"><slot></slot></div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-content": KContent;
    }
}
