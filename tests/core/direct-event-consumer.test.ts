import { expect, test } from "bun:test";
import { KallistoElement } from "../../src/core/base/element.ts";

class TestConsumer extends KallistoElement {
    consumed: Event[] = [];
    consume = this.createDirectEventConsumer((e: Event) => this.consumed.push(e));
}
customElements.define("test-consumer", TestConsumer);

function mount() {
    const host = document.createElement("test-consumer") as TestConsumer;
    const inner = document.createElement("div");
    const deeper = document.createElement("span");
    inner.append(deeper);
    host.append(inner);
    document.body.append(host);
    inner.addEventListener("ping", host.consume);
    return { host, inner, deeper };
}

test("an event from the inner element is consumed, and doesn't go further", () => {
    const { host, inner } = mount();
    const outside: Event[] = [];
    host.addEventListener("ping", (e) => outside.push(e));

    inner.dispatchEvent(new Event("ping", { bubbles: true }));

    expect(host.consumed.length).toBe(1);
    expect(outside).toEqual([]);
});

test("an event from something deeper is left alone, and goes on", () => {
    const { host, deeper } = mount();
    const outside: Event[] = [];
    host.addEventListener("ping", (e) => outside.push(e));

    deeper.dispatchEvent(new Event("ping", { bubbles: true }));

    expect(host.consumed).toEqual([]);
    expect(outside.length).toBe(1);
});
