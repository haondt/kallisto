import { type CSSResultGroup, LitElement, type ReactiveController } from "lit";
import { setDefaultAttribute, syncAttribute } from "../dom/attribute.ts";
import { listenForHtmxSwaps } from "../htmx.ts";
import { DEVICE_ATTRIBUTE, DEVICE_INHERITED_ATTRIBUTE, DeviceScope } from "../responsive/device.ts";
import type { Device } from "../responsive/devices.ts";
import { COMPONENT_STATES } from "./component-states.ts";
import { type HtmxSwapListener, isHtmxSwapListener } from "./htmx.ts";
import { getDeclaredDefault, type KallistoPropertyDeclaration, property } from "./property.ts";
import { ReadyReporter } from "./ready.ts";
import { renderQueue } from "./render-queue.ts";
import { baseStyles } from "./styles.ts";

export class KallistoElement extends LitElement {
    static override styles: CSSResultGroup = baseStyles;

    #htmxSwapListeners = new Set<HtmxSwapListener>();

    @property({ type: Boolean, reflect: true, attribute: "data-k-passive" }) accessor passive = false;
    @property({ type: Boolean, reflect: true, attribute: "data-k-passive:inherited" }) accessor passiveInherited =
        false;

    #elementInternals?: ElementInternals;
    #deviceScope?: DeviceScope;
    #readyReporter = new ReadyReporter(this);

    get elementInternals() {
        this.#elementInternals ??= this.attachInternals();
        return this.#elementInternals;
    }

    protected get deviceScope() {
        this.#deviceScope ??= new DeviceScope(this);
        return this.#deviceScope;
    }

    static override get observedAttributes() {
        // biome-ignore lint/complexity/noThisInStatic: Lit's getter finalizes the class it is read on, so it must run with this subclass as `this`
        return [...super.observedAttributes, DEVICE_ATTRIBUTE, DEVICE_INHERITED_ATTRIBUTE];
    }

    protected override performUpdate() {
        const isFirstUpdate = !this.hasUpdated;
        super.performUpdate();
        if (!isFirstUpdate || !this.hasUpdated) return;
        this.elementInternals.states?.add(COMPONENT_STATES.ready);
        this.#readyReporter.signalRendered();
    }

    // Lit sets a property to null when its attribute is removed. Removing a reflected default, as an htmx morph does when
    // it reuses an element, would leave the property null instead of back at its default.
    override attributeChangedCallback(name: string, old: string | null, value: string | null) {
        super.attributeChangedCallback(name, old, value);
        if (name === DEVICE_ATTRIBUTE) {
            this.requestUpdate();
            return;
        }
        if (name === DEVICE_INHERITED_ATTRIBUTE) {
            if (value !== null || this.#deviceScope) this.deviceScope.device = value as Device | null;
            this.requestUpdate();
            return;
        }
        if (value !== null && value !== "") return;
        const { elementProperties } = this.constructor as typeof KallistoElement;
        for (const [key, options] of elementProperties) {
            if (value === "" && !(options as KallistoPropertyDeclaration).emptyMeansOmitted) continue;
            const attributeName = typeof options.attribute === "string" ? options.attribute : String(key).toLowerCase();
            const defaultValue = getDeclaredDefault(options);
            if (attributeName === name && options.type !== Boolean && (defaultValue != null || value === ""))
                this[key as keyof this] = (defaultValue ?? null) as this[keyof this];
        }
    }

    #hasActivated = false;

    get hasActivated() {
        return this.#hasActivated;
    }

    override connectedCallback() {
        if (this.#hasActivated || this.getRootNode() instanceof ShadowRoot) {
            this.#activate();
            return;
        }
        renderQueue.enqueue(this, () => {
            if (!this.isConnected) return Promise.resolve();
            this.#activate();
            return this.updateComplete;
        });
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        if (!this.#hasActivated) return;
        this.deactivatedCallback();
    }

    #activate() {
        this.#hasActivated = true;
        super.connectedCallback();
        this.reconnectedCallback();
        this.activatedCallback();
    }

    /** Runs after LitElement.connectedCallback. */
    activatedCallback() {}

    /** Runs after LitElement.disconnectedCallback. */
    deactivatedCallback() {}

    /** Restores what this element keeps on itself. Runs on connect and after an htmx swap that reused it, so it must be safe to run any number of times, and only touch this element. */
    reconnectedCallback() {}

    /** Runs after an htmx swap that changed this element or part of its page, once everything in the swap is in place. */
    swapCompletedCallback() {
        for (const listener of this.#htmxSwapListeners) listener.hostSwapCompleted();
    }

    override addController(controller: ReactiveController) {
        super.addController(controller);
        if (isHtmxSwapListener(controller)) this.#htmxSwapListeners.add(controller);
    }

    override removeController(controller: ReactiveController) {
        super.removeController(controller);
        if (isHtmxSwapListener(controller)) this.#htmxSwapListeners.delete(controller);
    }

    /** Sets the attribute unless the element already has it, such as from the page's markup. */
    protected setDefaultAttribute(name: string, value: string) {
        setDefaultAttribute(this, name, value);
    }

    /** Sets the attribute to the value while the condition holds, and removes it otherwise. */
    protected syncAttribute(name: string, value: string, condition: boolean) {
        syncAttribute(this, name, value, condition);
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
        return [...this.childNodes].some((node) => {
            if (node instanceof Element) return !node.hasAttribute("slot");
            return !(node instanceof Comment) && !!node.textContent?.trim();
        });
    }

    /** `passive`, set on this element or inherited from an ancestor. */
    protected get isPassive() {
        return this.passive || this.closest("[data-k-passive\\:inherited]") !== null;
    }

    addDirectEventListener<Type extends keyof HTMLElementEventMap>(
        type: Type,
        handler: (e: HTMLElementEventMap[Type]) => void,
    ): void;
    addDirectEventListener(type: string, handler: (e: Event) => void): void;
    addDirectEventListener(type: string, handler: (e: never) => void) {
        this.addEventListener(type, (e) => {
            if (e.target === this) (handler as (e: Event) => void)(e);
        });
    }

    /** Returns a function that stops an event from bubbling any further, and calls the `handler` with it. */
    protected createEventConsumer<E extends Event>(handler: (e: E) => void): (e: E) => void {
        return (e) => {
            e.stopPropagation();
            handler(e);
        };
    }

    /**
     * Returns a function that calls the `handler` if the target of the event and the element on which the listener is
     * placed are the same.
     */
    protected createDirectEventHandler<E extends Event>(handler: (e: E) => void): (e: E) => void {
        return (e) => {
            if (e.target === e.currentTarget) handler(e);
        };
    }

    /** Like `createDirectEventHandler`, and stops the event from bubbling any further. */
    protected createDirectEventConsumer<E extends Event>(handler: (e: E) => void): (e: E) => void {
        return this.createDirectEventHandler((e: E) => {
            e.stopPropagation();
            handler(e);
        });
    }

    /** Fires a cancelable event, and returns true if the component should perform the associated self-manipulation */
    shouldProceed(event: Event) {
        const proceed = this.dispatchEvent(event);
        return proceed && !this.isPassive;
    }
}

function forEachActivatedComponentIn(root: Element, run: (element: KallistoElement) => void) {
    for (const element of [root, ...root.querySelectorAll("*")])
        if (element instanceof KallistoElement && element.hasActivated) run(element);
}

listenForHtmxSwaps({
    settled: (root) => forEachActivatedComponentIn(root, (element) => element.reconnectedCallback()),
    completed: (root) => forEachActivatedComponentIn(root, (element) => element.swapCompletedCallback()),
});
