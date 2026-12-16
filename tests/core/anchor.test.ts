import { beforeEach, expect, spyOn, test } from "bun:test";
import { html } from "lit";
import { AnchorBinding, findAnchor } from "../../src/core/anchor.ts";
import { KallistoElement } from "../../src/core/base/element.ts";

// Records the id of each anchor that hears a "ping", and how many times its listeners were added.
class AnchorProbe extends KallistoElement {
    anchor: Element | string | null = null;
    heard: string[] = [];
    bindCount = 0;
    binding = new AnchorBinding(this, {
        getAnchor: () => this.anchor,
        getAnchorListeners: () => {
            this.bindCount++;
            return [{ event: "ping", handler: (e) => this.heard.push((e.currentTarget as Element).id) }];
        },
    });

    protected override render() {
        return html`<slot name="anchor"></slot>`;
    }
}
customElements.define("test-anchor-probe", AnchorProbe);

async function mountProbe(html: string) {
    document.body.innerHTML = html;
    const probe = document.querySelector("test-anchor-probe") as AnchorProbe;
    await probe.updateComplete;
    return probe;
}

function ping(id: string) {
    document.getElementById(id)!.dispatchEvent(new Event("ping"));
}

beforeEach(() => {
    document.body.innerHTML = "";
});

function mount(html: string) {
    document.body.innerHTML = html;
    return document.querySelector("#host") as HTMLElement;
}

test("an element anchor is used as it is", () => {
    const host = mount(`<div id="host"></div><button id="target"></button>`);
    const target = document.querySelector("#target")!;
    expect(findAnchor(host, target)).toBe(target);
});

test("a selector anchor finds the one matching element in the host's root", () => {
    const host = mount(`<div id="host"></div><button id="target"></button>`);
    expect(findAnchor(host, "#target")).toBe(document.querySelector("#target"));
});

test("a selector that matches nothing finds no anchor, silently", () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    const host = mount(`<div id="host"></div>`);
    expect(findAnchor(host, "#nothing-here")).toBeNull();
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
});

test("a selector that matches several elements finds the first, and warns once", () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    const host = mount(`<div id="host"></div><i class="x"></i><i class="x"></i>`);
    expect(findAnchor(host, ".x")).toBe(document.querySelector(".x"));
    expect(findAnchor(host, ".x")).toBe(document.querySelector(".x"));
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
});

test("a selector that isn't valid finds no anchor, and warns once", () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    const host = mount(`<div id="host"></div>`);
    expect(findAnchor(host, "!!")).toBeNull();
    expect(findAnchor(host, "!!")).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
});

test("without an anchor, the element in the anchor slot is used, and the parent element is not", () => {
    const host = mount(`<div><div id="host"><button slot="anchor"></button><button></button></div></div>`);
    expect(findAnchor(host, null)).toBe(host.querySelector('[slot="anchor"]'));

    const bare = mount(`<div><div id="host"></div></div>`);
    expect(findAnchor(bare, null)).toBeNull();
});

test("the anchor slot wins over an anchor set on the host", () => {
    const host = mount(`<div id="host"><button slot="anchor"></button></div><button id="target"></button>`);
    expect(findAnchor(host, "#target")).toBe(host.querySelector('[slot="anchor"]'));
});

test("an empty anchor is an invalid selector, and warns once", () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    const host = mount(`<div id="host"></div>`);
    expect(findAnchor(host, "")).toBeNull();
    expect(findAnchor(host, "")).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
});

test("a keyword selector anchors to the first match around the host", () => {
    const host = mount(
        `<button class="b" id="before"></button><div id="host"></div><button class="b" id="after"></button>`,
    );
    expect(findAnchor(host, "next .b")).toBe(document.querySelector("#after"));
    expect(findAnchor(host, "previous .b")).toBe(document.querySelector("#before"));
});

test("the binding listens to the slotted anchor, and moves to the element that replaces it", async () => {
    const probe = await mountProbe(`<test-anchor-probe><button slot="anchor" id="first"></button></test-anchor-probe>`);
    expect(probe.binding.element).toBe(document.querySelector("#first"));

    probe
        .querySelector("#first")!
        .replaceWith(Object.assign(document.createElement("button"), { slot: "anchor", id: "second" }));
    await new Promise((resolve) => setTimeout(resolve));
    await probe.updateComplete;
    ping("second");

    expect(probe.binding.element).toBe(document.querySelector("#second"));
    expect(probe.heard).toEqual(["second"]);
});

test("after a swap replaces a selector's anchor, the binding listens to the new one only", async () => {
    const probe = await mountProbe(`<button id="target"></button><test-anchor-probe></test-anchor-probe>`);
    probe.anchor = "#target";
    probe.requestUpdate();
    await probe.updateComplete;
    const old = document.querySelector("#target")!;

    old.replaceWith(Object.assign(document.createElement("button"), { id: "target" }));
    probe.swapCompletedCallback();
    await probe.updateComplete;
    old.dispatchEvent(new Event("ping"));
    ping("target");

    expect(probe.heard).toEqual(["target"]);
});

test("a moved host still listens to its anchor", async () => {
    const probe = await mountProbe(
        `<button id="target"></button><div id="a"></div><test-anchor-probe></test-anchor-probe>`,
    );
    probe.anchor = "#target";
    probe.requestUpdate();
    await probe.updateComplete;

    document.querySelector("#a")!.append(probe);
    await probe.updateComplete;
    ping("target");

    expect(probe.heard).toEqual(["target"]);
});

test("rebind adds the listeners again to the same anchor, once", async () => {
    const probe = await mountProbe(`<test-anchor-probe><button slot="anchor" id="first"></button></test-anchor-probe>`);
    expect(probe.bindCount).toBe(1);

    probe.binding.rebind();
    await probe.updateComplete;
    ping("first");

    expect(probe.bindCount).toBe(2);
    expect(probe.heard).toEqual(["first"]);
});

test("a host with no anchor binds nothing", async () => {
    const probe = await mountProbe(`<div><test-anchor-probe></test-anchor-probe></div>`);
    expect(probe.binding.element).toBeNull();
    expect(probe.bindCount).toBe(0);
});

test("an anchor selector that matches nothing yet binds once a matching element is added", async () => {
    const probe = await mountProbe(`<test-anchor-probe></test-anchor-probe>`);
    probe.anchor = "#late";
    probe.requestUpdate();
    await probe.updateComplete;
    expect(probe.binding.element).toBeNull();

    document.body.append(Object.assign(document.createElement("button"), { id: "late" }));
    await new Promise((resolve) => setTimeout(resolve));
    await probe.updateComplete;
    ping("late");

    expect(probe.binding.element).toBe(document.querySelector("#late"));
    expect(probe.heard).toEqual(["late"]);
});

test("once the anchor is found, other changes to the document do not update the host", async () => {
    const probe = await mountProbe(`<button id="target"></button><test-anchor-probe></test-anchor-probe>`);
    probe.anchor = "#target";
    probe.requestUpdate();
    await probe.updateComplete;
    const bindsBefore = probe.bindCount;

    document.body.append(document.createElement("div"));
    await new Promise((resolve) => setTimeout(resolve));

    expect(probe.isUpdatePending).toBe(false);
    expect(probe.bindCount).toBe(bindsBefore);
});

test("a host that is waiting for an anchor waits again after it is moved", async () => {
    const probe = await mountProbe(`<div id="a"><test-anchor-probe></test-anchor-probe></div><div id="b"></div>`);
    probe.anchor = "#late";
    probe.requestUpdate();
    await probe.updateComplete;

    document.querySelector("#b")!.append(probe);
    await probe.updateComplete;
    document.body.append(Object.assign(document.createElement("button"), { id: "late" }));
    await new Promise((resolve) => setTimeout(resolve));
    await probe.updateComplete;

    expect(probe.binding.element).toBe(document.querySelector("#late"));
});
