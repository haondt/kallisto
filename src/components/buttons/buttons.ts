import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { RowWrap } from "../../core/layout.ts";
import "../frame/frame.ts";
import type { FrameJustify } from "../frame/frame.ts";
import { styles } from "./buttons.styles.ts";

/**
 * A wrapping row of buttons: right-aligned, centred, line gap. Shorthand for `<k-frame template="button-container">`:
 * for anything beyond `justify` and `wrap`, use the frame.
 *
 * @slot - the buttons
 */
@customElement("k-buttons")
export class KButtons extends KallistoElement {
    static override styles = styles;

    /** Where the buttons sit along the row. */
    @property({ reflect: true }) accessor justify: FrameJustify = "end";
    /** `nowrap` keeps them on one line. */
    @property({ reflect: true }) accessor wrap: RowWrap = "wrap";

    protected override render() {
        return html`<k-frame
            template="button-container"
            justify=${this.justify}
            flex=${this.wrap === "nowrap" ? "row" : "row-wrap"}
        ><slot></slot></k-frame>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-buttons": KButtons;
    }
}
