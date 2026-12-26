import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { styles } from "./skeleton-card.styles.ts";
import { K_SKELETON_CARD } from "./skeleton-card.tag.ts";

/**
 * A card-shaped placeholder.
 *
 * @slot - the placeholder content
 */
@customElement(K_SKELETON_CARD)
export class KSkeletonCard extends KallistoElement {
    static override styles = styles;

    protected override render() {
        return html`<k-lite-frame part="frame" spacing="card" radius="card"><slot></slot></k-lite-frame>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_SKELETON_CARD]: KSkeletonCard;
    }
}
