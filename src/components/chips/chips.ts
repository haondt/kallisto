import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { Wrap } from "../../core/layout.ts";
import type { FrameJustify } from "../frame/frame.spec.ts";
import { styles } from "./chips.styles.ts";
import { K_CHIPS } from "./chips.tag.ts";

/**
 * A wrapping row of chips: centred, line gap. Shorthand for `<k-lite-frame template="chip-container">`:
 * for anything beyond `justify` and `wrap`, use the frame.
 *
 * @slot - the chips
 */
@customElement(K_CHIPS)
export class KChips extends KallistoElement {
    static override styles = styles;

    /** Where the chips sit along the row. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor justify: FrameJustify = "start";
    /** `nowrap` keeps them on one line. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor wrap: Wrap = "wrap";

    protected override render() {
        return html`<k-lite-frame
            template="chip-container"
            justify=${this.justify}
            flex=${this.wrap === "nowrap" ? "row" : "row-wrap"}
        ><slot></slot></k-lite-frame>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_CHIPS]: KChips;
    }
}
