import { expect, test } from "bun:test";
import { KallistoElement } from "../../src/core/base/element.ts";
import { ContextConsumer, ContextProvider, createContext } from "../../src/core/context.ts";

const GREETING = createContext<string>("test-greeting", "nobody");

class GreetingProvider extends KallistoElement {
    provider = new ContextProvider(this, GREETING);
}
class GreetingConsumer extends KallistoElement {
    heard: string[] = [];
    consumer = new ContextConsumer(this, GREETING, (value) => this.heard.push(value));
}
class GreetingBoth extends KallistoElement {
    provider = new ContextProvider(this, GREETING);
    consumer = new ContextConsumer(this, GREETING);
}
class ShadowedConsumer extends KallistoElement {
    protected override createRenderRoot() {
        const root = super.createRenderRoot();
        root.append(document.createElement("context-test-consumer"));
        return root;
    }
}
customElements.define("context-test-provider", GreetingProvider);
customElements.define("context-test-consumer", GreetingConsumer);
customElements.define("context-test-both", GreetingBoth);
customElements.define("context-test-shadowed", ShadowedConsumer);

function provide(value: string) {
    const provider = document.createElement("context-test-provider") as GreetingProvider;
    provider.provider.publish(value);
    return provider;
}

function consumer() {
    return document.createElement("context-test-consumer") as GreetingConsumer;
}

test("a consumer with no provider has the default, and hears it once", () => {
    const element = consumer();
    document.body.append(element);

    expect(element.consumer.value).toBe("nobody");
    expect(element.heard).toEqual(["nobody"]);
});

test("a consumer takes the value of the provider around it, and hears each publish", () => {
    const provider = provide("hello");
    document.body.append(provider);
    const element = consumer();
    provider.append(element);

    provider.provider.publish("hi");

    expect(element.heard).toEqual(["hello", "hi"]);
    expect(element.consumer.value).toBe("hi");
});

test("a consumer takes the value of the nearest provider only", () => {
    const outer = provide("outer");
    document.body.append(outer);
    const inner = provide("inner");
    outer.append(inner);
    const element = consumer();
    inner.append(element);

    outer.provider.publish("outer again");

    expect(element.heard).toEqual(["inner"]);
});

let lateTags = 0;

// An element in the document that is not defined yet, and the function that defines it as a provider of `value`.
function lateProvider(value: string) {
    const tag = `context-test-late-${lateTags++}`;
    const element = document.createElement(tag);
    function define() {
        customElements.define(
            tag,
            class extends GreetingProvider {
                constructor() {
                    super();
                    this.provider.publish(value);
                }
            },
        );
    }
    return { element, define };
}

test("a provider that is defined after its consumer connected takes it over", () => {
    const late = lateProvider("late");
    const element = consumer();
    late.element.append(element);
    document.body.append(late.element);
    expect(element.consumer.value).toBe("nobody");

    late.define();

    expect(element.consumer.value).toBe("late");
});

test("a provider that is defined between a consumer and its provider takes it over", () => {
    const outer = provide("outer");
    document.body.append(outer);
    const late = lateProvider("inner");
    const element = consumer();
    late.element.append(element);
    outer.append(late.element);
    expect(element.consumer.value).toBe("outer");

    late.define();

    expect(element.consumer.value).toBe("inner");
});

test("a consumer inside a shadow root finds the provider around its host", () => {
    const provider = provide("across");
    const shadowed = document.createElement("context-test-shadowed") as ShadowedConsumer;
    provider.append(shadowed);
    document.body.append(provider);

    const element = shadowed.shadowRoot!.querySelector("context-test-consumer") as GreetingConsumer;

    expect(element.consumer.value).toBe("across");
});

test("a provider that is defined late takes a consumer inside a shadow root", () => {
    const late = lateProvider("late");
    const shadowed = document.createElement("context-test-shadowed") as ShadowedConsumer;
    late.element.append(shadowed);
    document.body.append(late.element);
    const element = shadowed.shadowRoot!.querySelector("context-test-consumer") as GreetingConsumer;
    expect(element.consumer.value).toBe("nobody");

    late.define();

    expect(element.consumer.value).toBe("late");
});

test("a consumer on the same element as a provider takes the one around it, not its own", () => {
    const outer = provide("outer");
    const both = document.createElement("context-test-both") as GreetingBoth;
    both.provider.publish("own");
    outer.append(both);
    document.body.append(outer);

    expect(both.consumer.value).toBe("outer");
});

test("a consumer goes back to the default when its provider is removed", () => {
    const provider = provide("here");
    const element = consumer();
    provider.append(element);
    document.body.append(provider);
    expect(element.consumer.value).toBe("here");

    element.remove();
    document.body.append(element);

    expect(element.consumer.value).toBe("nobody");
});

test("a consumer that is removed no longer hears the provider", () => {
    const provider = provide("here");
    document.body.append(provider);
    const element = consumer();
    provider.append(element);

    element.remove();
    provider.provider.publish("gone");

    expect(element.heard).toEqual(["here"]);
});

test("a provider that connects does not ask the consumers outside it again", () => {
    const requests: Event[] = [];
    document.addEventListener("context-request", (e) => requests.push(e));
    const loose = Array.from({ length: 20 }, consumer);
    document.body.append(...loose);

    for (let index = 0; index < 20; index++) document.body.append(provide(String(index)));

    expect(requests).toHaveLength(0);
    expect(loose.every((element) => element.heard.length === 1)).toBe(true);
});
