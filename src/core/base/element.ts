import { type CSSResultGroup, LitElement, type ReactiveController } from "lit";
import { listenForHtmxSwaps } from "../htmx.ts";
import { DeviceScope } from "../responsive/device.ts";
import type { Device } from "../responsive/devices.ts";
import { getDeclaredDefault, property } from "./property.ts";
import { baseStyles } from "./styles.ts";

/** A controller that also re-resolves what it found elsewhere in the document after an htmx swap. */
export interface SwapAwareController extends ReactiveController {
    hostSwapCompleted?(): void;
}

export class KallistoElement extends LitElement {
    static override styles: CSSResultGroup = baseStyles;

    // Lit keeps its controllers to itself, so the ones to tell about a swap are kept here too.
    #controllers = new Set<SwapAwareController>();

    /** If true, the element will fire cancelable `k:` events, but it wont manipulate its own DOM. Those changes are left to the consumer. */
    @property({ type: Boolean, reflect: true }) accessor passive = false;
    /** `passive` for this element and its descendants. */
    @property({ type: Boolean, reflect: true, attribute: "passive:inherited" }) accessor passiveInherited = false;
    /** The device the element acts as, whatever the viewport is. `auto` follows the viewport, and unset follows what is set around the element. */
    @property({ reflect: true }) accessor device: Device | null = null;

    #deviceScope?: DeviceScope;

    /** Made on first use, so that only an element that gives a device to its descendants provides the context. */
    protected get deviceScope() {
        this.#deviceScope ??= new DeviceScope(this);
        return this.#deviceScope;
    }

    /** `device` for this element and its descendants. */
    @property({ reflect: true, attribute: "device:inherited" })
    set deviceInherited(device: Device | null) {
        if (device !== null || this.#deviceScope) this.deviceScope.device = device;
    }
    get deviceInherited() {
        return this.#deviceScope?.device ?? null;
    }

    // Lit sets a property to null when its attribute is removed. Removing a reflected default, as an htmx morph does when
    // it reuses an element, would leave the property null instead of back at its default.
    override attributeChangedCallback(name: string, old: string | null, value: string | null) {
        super.attributeChangedCallback(name, old, value);
        if (value !== null) return;
        const { elementProperties } = this.constructor as typeof KallistoElement;
        for (const [key, options] of elementProperties) {
            const attributeName = typeof options.attribute === "string" ? options.attribute : String(key).toLowerCase();
            const defaultValue = getDeclaredDefault(options);
            if (attributeName === name && options.type !== Boolean && defaultValue != null)
                this[key as keyof this] = defaultValue as this[keyof this];
        }
    }

    override connectedCallback() {
        super.connectedCallback();
        this.reconnectedCallback();
    }

    /**
     * Puts right what this element keeps on itself, such as attributes it sets for accessibility. It runs on connect, and
     * again after an htmx swap that reused this element, which would have stripped what the markup doesn't have. It
     * must be safe to run any number of times, and only touch this element.
     */
    reconnectedCallback() {}

    /**
     * Re-resolves what this element found elsewhere in the document, such as its anchor. It runs after an htmx swap
     * that changed the element or part of its page, once everything in the swap is in place. Its controllers'
     * `hostSwapCompleted` run here too.
     */
    swapCompletedCallback() {
        for (const controller of this.#controllers) controller.hostSwapCompleted?.();
    }

    override addController(controller: SwapAwareController) {
        super.addController(controller);
        this.#controllers.add(controller);
    }

    override removeController(controller: SwapAwareController) {
        super.removeController(controller);
        this.#controllers.delete(controller);
    }

    /** The direct child that fills the named slot, or null. A nested element's slotted child doesn't count. */
    protected getSlotted<T extends Element = Element>(name: string): T | null {
        return this.querySelector<T>(`:scope > [slot="${name}"]`);
    }

    protected hasSlotted(name: string) {
        return this.getSlotted(name) !== null;
    }

    /** Whether the default slot has an element (or non-whitespace text) */
    protected hasDefaultSlotContent() {
        return [...this.childNodes].some((node) =>
            node instanceof Element ? !node.hasAttribute("slot") : !!node.textContent?.trim(),
        );
    }

    /** `passive`, set on this element or inherited from an ancestor. */
    protected get isPassive() {
        return this.passive || this.closest("[passive\\:inherited]") !== null;
    }

    /** Listens for a `k:trigger:*` event sent to this element itself, not one that bubbled up from inside it. */
    protected addTriggerListener<Type extends keyof HTMLElementEventMap>(
        type: Type,
        handler: (e: HTMLElementEventMap[Type]) => void,
    ) {
        this.addEventListener(type, (e) => {
            if (e.target === this) handler(e);
        });
    }

    /** Fires a cancelable event, and returns true if the component should perform the associated self-manipulation */
    protected shouldProceed(event: Event) {
        const proceed = this.dispatchEvent(event);
        return proceed && !this.isPassive;
    }
}

function callOnKallistoElementsIn(root: Element, hook: "reconnectedCallback" | "swapCompletedCallback") {
    for (const element of [root, ...root.querySelectorAll("*")])
        if (element instanceof KallistoElement) element[hook]();
}

listenForHtmxSwaps({
    settled: (root) => callOnKallistoElementsIn(root, "reconnectedCallback"),
    completed: (root) => callOnKallistoElementsIn(root, "swapCompletedCallback"),
});
