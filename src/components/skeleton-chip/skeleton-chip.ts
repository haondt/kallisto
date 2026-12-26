import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import "../chip/chip.ts";
import type { ChipColor, ChipVariant } from "../chip/chip.ts";
import { styles } from "./skeleton-chip.styles.ts";
import { K_SKELETON_CHIP } from "./skeleton-chip.tag.ts";

/** A chip-shaped placeholder of a given width. */
@customElement(K_SKELETON_CHIP)
export class KSkeletonChip extends KallistoElement {
    static override styles = styles;

    /** Width of the placeholder, as a CSS length. */
    @property() accessor width = "40px";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor variant: ChipVariant = "fill";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor color: ChipColor = "text";
    /** Width of a blank label before the placeholder, as a CSS length. */
    @property() accessor labelWidth: string | null = null;

    protected override render() {
        return html`<k-chip
            part="chip"
            variant=${this.variant}
            color=${this.color}
            label=${ifDefined(this.labelWidth === null ? undefined : "\u00a0")}
            style=${ifDefined(this.labelWidth === null ? undefined : `--_skeleton-label-width: ${this.labelWidth}`)}
            ><span class="skeleton" style="width: ${this.width}"></span
        ></k-chip>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_SKELETON_CHIP]: KSkeletonChip;
    }
}
