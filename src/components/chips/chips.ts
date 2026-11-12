import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { RowWrap } from "../../core/layout.ts";
import "../frame/frame.ts";
import type { FrameJustify } from "../frame/frame.ts";
import { styles } from "./chips.styles.ts";

/**
 * A wrapping row of chips: centred, line gap. Shorthand for `<k-frame template="chip-container">`:
 * for anything beyond `justify` and `wrap`, use the frame.
 *
 * @slot - the chips
 */
@customElement("k-chips")
export class KChips extends KallistoElement {
    static override styles = styles;

    /** Where the chips sit along the row. */
    @property({ reflect: true }) accessor justify: FrameJustify = "start";
    /** `nowrap` keeps them on one line. */
    @property({ reflect: true }) accessor wrap: RowWrap = "wrap";

    protected override render() {
        return html`<k-frame
            template="chip-container"
            justify=${this.justify}
            flex=${this.wrap === "nowrap" ? "row" : "row-wrap"}
        ><slot></slot></k-frame>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-chips": KChips;
    }
}
