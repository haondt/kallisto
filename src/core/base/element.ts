import { type CSSResultGroup, LitElement } from "lit";
import { property } from "lit/decorators.js";
import { baseStyles } from "./styles.ts";

export class KallistoElement extends LitElement {
    static override styles: CSSResultGroup = baseStyles;

    /** If true, the element still fires its cancelable `k:` events, but skips what it does next. The changes to the html state is left to the consumer. */
    @property({ type: Boolean, reflect: true }) accessor controlled = false;

    /** `controlled` for this element and its descendants. */
    @property({ type: Boolean, reflect: true, attribute: "controlled:inherited" }) accessor controlledInherited = false;

    /** Fires a cancelable event, and returns true if the component should perform the associated self-manipulation */
    protected shouldProceed(event: Event) {
        const proceed = this.dispatchEvent(event);
        return proceed && !this.controlled && !this.closest("[controlled\\:inherited]");
    }
}
