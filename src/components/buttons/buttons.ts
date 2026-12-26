import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { Wrap } from "../../core/layout.ts";
import type { FrameJustify } from "../frame/frame.spec.ts";
import { styles } from "./buttons.styles.ts";
import { K_BUTTONS } from "./buttons.tag.ts";

/**
 * A wrapping row of buttons: right-aligned, centred, line gap. Shorthand for `<k-lite-frame template="button-container">`:
 * for anything beyond `justify` and `wrap`, use the frame.
 *
 * @slot - the buttons
 */
@customElement(K_BUTTONS)
export class KButtons extends KallistoElement {
    static override styles = styles;

    /** Where the buttons sit along the row. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor justify: FrameJustify = "end";
    /** `nowrap` keeps them on one line. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor wrap: Wrap = "wrap";

    protected override render() {
        return html`<k-lite-frame
            template="button-container"
            justify=${this.justify}
            flex=${this.wrap === "nowrap" ? "row" : "row-wrap"}
        ><slot></slot></k-lite-frame>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_BUTTONS]: KButtons;
    }
}
