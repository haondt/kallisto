import { type CSSResultGroup, LitElement } from "lit";
import { property } from "lit/decorators.js";
import { baseStyles } from "./styles.ts";

export class KallistoElement extends LitElement {
    static override styles: CSSResultGroup = baseStyles;

    /** If true, the element will fire cancelable `k:` events, but it wont manipulate its own DOM. Those changes are left to the consumer. */
    @property({ type: Boolean, reflect: true }) accessor passive = false;
    /** `passive` for this element and its descendants. */
    @property({ type: Boolean, reflect: true, attribute: "passive:inherited" }) accessor passiveInherited = false;

    /** The direct child that fills the named slot, or null. A nested element's slotted child doesn't count. */
    protected getSlotted<T extends Element = Element>(name: string): T | null {
        return this.querySelector<T>(`:scope > [slot="${name}"]`);
    }

    protected hasSlotted(name: string) {
        return this.getSlotted(name) !== null;
    }

    /** `passive`, set on this element or inherited from an ancestor. */
    protected get isPassive() {
        return this.passive || this.closest("[passive\\:inherited]") !== null;
    }

    /** Fires a cancelable event, and returns true if the component should perform the associated self-manipulation */
    protected shouldProceed(event: Event) {
        const proceed = this.dispatchEvent(event);
        return proceed && !this.isPassive;
    }
}
