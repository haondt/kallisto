import type { ReactiveController, ReactiveControllerHost } from "lit";
import { getFlatTreeParent } from "./dom/flat-tree.ts";

type ContextHost = ReactiveControllerHost & HTMLElement;

/** What a `ContextProvider` gives and a `ContextConsumer` asks for. `defaultValue` is what a consumer has while nothing provides it. */
export interface Context<T> {
    readonly name: string;
    readonly defaultValue: T;
}

export function createContext<T>(name: string, defaultValue: T): Context<T> {
    return { name, defaultValue };
}

// Every provider, by the element it is on. A consumer finds its provider by walking up from its host.
const providers = new WeakMap<Element, Map<Context<unknown>, ContextProvider<unknown>>>();
// The consumers, by context, that found an element not yet defined above them. Such an element may turn out to be the
// provider, and it takes them when it is made. A consumer with only defined elements above it has nothing to wait for.
const waitingConsumers = new Map<Context<unknown>, Set<ContextConsumer<unknown>>>();
// Every consumer that is connected, by context.
const connectedConsumers = new Map<Context<unknown>, Set<ContextConsumer<unknown>>>();

function consumersIn(registry: Map<Context<unknown>, Set<ContextConsumer<unknown>>>, context: Context<unknown>) {
    const consumers = registry.get(context) ?? new Set();
    registry.set(context, consumers);
    return consumers;
}

function isNotYetDefined(element: Element) {
    return element.localName.includes("-") && !customElements.get(element.localName);
}

function findNearestProvider<T>(context: Context<T>, start: Element | null) {
    let isWaiting = false;
    for (let node = start; node; node = getFlatTreeParent(node)) {
        const provider = providers.get(node)?.get(context as Context<unknown>);
        if (provider) return { provider: provider as unknown as ContextProvider<T>, isWaiting };
        isWaiting ||= isNotYetDefined(node);
    }
    return { provider: null, isWaiting };
}

function isInside(node: Element, ancestor: Element) {
    for (let parent = getFlatTreeParent(node); parent; parent = getFlatTreeParent(parent))
        if (parent === ancestor) return true;
    return false;
}

/** Offers a value to every `ContextConsumer` of the context inside its host, other than the host itself. */
export class ContextProvider<T> {
    readonly context: Context<T>;
    readonly host: ContextHost;
    /** The consumers that take their value from this provider. */
    readonly consumers = new Set<ContextConsumer<T>>();
    #value: T;

    constructor(host: ContextHost, context: Context<T>) {
        this.host = host;
        this.context = context;
        this.#value = context.defaultValue;
        const byContext = providers.get(host) ?? new Map();
        providers.set(host, byContext);
        byContext.set(context as Context<unknown>, this as unknown as ContextProvider<unknown>);
        if (host.isConnected) this.#takeConsumersInside(waitingConsumers);
    }

    get value() {
        return this.#value;
    }

    /** Gives the new value to the consumers. */
    publish(value: T) {
        this.#value = value;
        for (const consumer of [...this.consumers]) consumer.receive(value);
    }

    /** For a provider made after its host connected, such as one made on first use: the consumers inside the host take their value from it. */
    takeConsumersAlreadyInside() {
        if (this.host.isConnected) this.#takeConsumersInside(connectedConsumers);
    }

    // An element defined after its consumers connected is built in place, with the waiting ones already inside it.
    #takeConsumersInside(registry: Map<Context<unknown>, Set<ContextConsumer<unknown>>>) {
        for (const consumer of [...(registry.get(this.context as Context<unknown>) ?? [])])
            if (isInside(consumer.host, this.host)) consumer.findProvider();
    }
}

/** Keeps `value` as that of the nearest provider of the context around its host, or the context's default. */
export class ContextConsumer<T> implements ReactiveController {
    readonly context: Context<T>;
    readonly host: ContextHost;
    #callback: ((value: T) => void) | undefined;
    #provider: ContextProvider<T> | null = null;
    #value: T;

    /** `callback` runs on connecting, and again whenever the value changes. */
    constructor(host: ContextHost, context: Context<T>, callback?: (value: T) => void) {
        this.host = host;
        this.context = context;
        this.#callback = callback;
        this.#value = context.defaultValue;
        host.addController(this);
    }

    get value() {
        return this.#value;
    }

    hostConnected() {
        this.findProvider();
    }

    hostDisconnected() {
        this.#leave();
    }

    findProvider() {
        this.#leave();
        const { provider, isWaiting } = findNearestProvider(this.context, getFlatTreeParent(this.host));
        this.#provider = provider;
        provider?.consumers.add(this);
        if (isWaiting) this.#in(waitingConsumers).add(this as unknown as ContextConsumer<unknown>);
        this.#in(connectedConsumers).add(this as unknown as ContextConsumer<unknown>);
        this.receive(provider ? provider.value : this.context.defaultValue);
    }

    receive(value: T) {
        this.#value = value;
        this.host.requestUpdate();
        this.#callback?.(value);
    }

    #in(registry: Map<Context<unknown>, Set<ContextConsumer<unknown>>>) {
        return consumersIn(registry, this.context as Context<unknown>) as Set<ContextConsumer<unknown>>;
    }

    #leave() {
        this.#provider?.consumers.delete(this);
        this.#provider = null;
        this.#in(connectedConsumers).delete(this as unknown as ContextConsumer<unknown>);
        this.#in(waitingConsumers).delete(this as unknown as ContextConsumer<unknown>);
    }
}
