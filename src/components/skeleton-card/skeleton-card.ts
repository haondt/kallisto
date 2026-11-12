import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import "../frame/frame.ts";
import { styles } from "./skeleton-card.styles.ts";

/**
 * A card-shaped placeholder.
 *
 * @slot - the placeholder content
 */
@customElement("k-skeleton-card")
export class KSkeletonCard extends KallistoElement {
    static override styles = styles;

    protected override render() {
        return html`<k-frame part="frame" spacing="card" radius="card"><slot></slot></k-frame>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-skeleton-card": KSkeletonCard;
    }
}
