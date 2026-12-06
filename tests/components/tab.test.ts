import { expect, test } from "bun:test";
import "../../src/components/tab/tab.ts";
import type { KTab } from "../../src/components/tab/tab.ts";

async function mount(href = "") {
    const el = document.createElement("k-tab") as KTab;
    el.href = href;
    document.body.append(el);
    await el.updateComplete;
    return el;
}

test("renders an anchor with an href and a button without", async () => {
    const link = await mount("/docs");
    expect(link.shadowRoot?.querySelector("a")?.getAttribute("href")).toBe("/docs");
    expect(link.shadowRoot?.querySelector("button")).toBeNull();

    const action = await mount();
    expect(action.shadowRoot?.querySelector("button")).not.toBeNull();
    expect(action.shadowRoot?.querySelector("a")).toBeNull();
});

test("active is reflected and marks the tab selected", async () => {
    const el = await mount();
    function inner() {
        return el.shadowRoot?.querySelector("button");
    }
    expect(inner()?.getAttribute("aria-selected")).toBe("false");

    el.active = true;
    await el.updateComplete;

    expect(el.hasAttribute("active")).toBe(true);
    expect(inner()?.getAttribute("aria-selected")).toBe("true");
});

test("an active link is also the current page", async () => {
    const el = await mount("/docs");
    expect(el.shadowRoot?.querySelector("a")?.hasAttribute("aria-current")).toBe(false);

    el.active = true;
    await el.updateComplete;

    expect(el.shadowRoot?.querySelector("a")?.getAttribute("aria-current")).toBe("page");
});

test("name is reflected", async () => {
    const el = await mount();
    el.name = "details";
    await el.updateComplete;
    expect(el.getAttribute("name")).toBe("details");
});
