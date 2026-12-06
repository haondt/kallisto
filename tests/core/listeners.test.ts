import { expect, test } from "bun:test";
import { LitElement } from "lit";
import { EventListeners } from "../../src/core/listeners.ts";

class Host extends LitElement {
    listeners = new EventListeners(this);
}
customElements.define("listeners-test-host", Host);

function mount() {
    const host = document.createElement("listeners-test-host") as Host;
    document.body.append(host);
    return host;
}

test("an added listener fires on its target", () => {
    const host = mount();
    let fired = 0;
    host.listeners.add(document, "k-test", () => fired++);

    document.dispatchEvent(new Event("k-test"));

    expect(fired).toBe(1);
    host.remove();
});

test("after clear none of its listeners fire", () => {
    const host = mount();
    let fired = 0;
    host.listeners.add(document, "k-test", () => fired++);
    host.listeners.add(window, "k-test", () => fired++);
    host.listeners.clear();

    document.dispatchEvent(new Event("k-test"));
    window.dispatchEvent(new Event("k-test"));

    expect(fired).toBe(0);
    host.remove();
});

test("it can be used again after clear", () => {
    const host = mount();
    let fired = 0;
    function handler() {
        fired++;
    }
    host.listeners.add(document, "k-test", handler);
    host.listeners.clear();
    host.listeners.add(document, "k-test", handler);

    document.dispatchEvent(new Event("k-test"));

    expect(fired).toBe(1);
    host.remove();
});

test("disconnecting the host clears it", () => {
    const host = mount();
    let fired = 0;
    host.listeners.add(document, "k-test", () => fired++);

    host.remove();
    document.dispatchEvent(new Event("k-test"));

    expect(fired).toBe(0);
});

test("options such as once are passed to the listener", () => {
    const host = mount();
    let fired = 0;
    host.listeners.add(document, "k-test", () => fired++, { once: true });

    document.dispatchEvent(new Event("k-test"));
    document.dispatchEvent(new Event("k-test"));

    expect(fired).toBe(1);
    host.remove();
});
