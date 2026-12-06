import { expect, test } from "bun:test";
import "../../src/components/sidebar-item/sidebar-item.ts";
import type { KSidebarItem } from "../../src/components/sidebar-item/sidebar-item.ts";

async function mount(href = "") {
    const el = document.createElement("k-sidebar-item") as KSidebarItem;
    el.href = href;
    document.body.append(el);
    await el.updateComplete;
    return el;
}

test("renders an anchor with an href and a plain row without", async () => {
    const link = await mount("/docs");
    expect(link.shadowRoot?.querySelector("a")?.getAttribute("href")).toBe("/docs");
    expect(link.shadowRoot?.querySelector("button")).toBeNull();

    const action = await mount();
    expect(action.shadowRoot?.querySelector(".row")).not.toBeNull();
    expect(action.shadowRoot?.querySelector("a")).toBeNull();
});

test("active marks the item as the current page", async () => {
    const el = await mount("/docs");
    el.active = true;
    await el.updateComplete;

    expect(el.hasAttribute("active")).toBe(true);
    expect(el.shadowRoot?.querySelector("a")?.getAttribute("aria-current")).toBe("page");
});
