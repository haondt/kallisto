import { beforeEach, expect, test } from "bun:test";
import "../../src/components/sidebar/sidebar.ts";
import "../../src/components/page/page.ts";
import type { KPage } from "../../src/components/page/page.ts";
import type { KSidebar } from "../../src/components/sidebar/sidebar.ts";
import type { KSidebarItem } from "../../src/components/sidebar-item/sidebar-item.ts";
import type { KBeforeSelectEvent } from "../../src/core/events/common.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(count = 2, container: Element = document.body) {
    const sidebar = document.createElement("k-sidebar") as KSidebar;
    for (let i = 0; i < count; i++) {
        const item = document.createElement("k-sidebar-item") as KSidebarItem;
        item.href = `#/${i}`;
        sidebar.append(item);
    }
    container.append(sidebar);
    const items = [...sidebar.querySelectorAll("k-sidebar-item")] as KSidebarItem[];
    await Promise.all([sidebar.updateComplete, ...items.map((i) => i.updateComplete)]);
    return { sidebar, items };
}

async function mountDirectlyInPage() {
    const page = document.createElement("k-page");
    document.body.append(page);
    return { page, ...(await mount(2, page)) };
}

function click(item: KSidebarItem, init: MouseEventInit = {}) {
    const event = new MouseEvent("click", { bubbles: true, composed: true, cancelable: true, ...init });
    item.shadowRoot?.querySelector("a")?.dispatchEvent(event);
    return event;
}

test("renders a default slot", async () => {
    const { sidebar } = await mount(0);
    expect(sidebar.shadowRoot?.querySelector("slot:not([name])")).not.toBeNull();
});

function findFrame(sidebar: KSidebar) {
    return sidebar.shadowRoot?.querySelector("k-lite-frame");
}

test("a seamless sidebar has no spacing around its entries", async () => {
    const { sidebar } = await mount(0);
    expect(findFrame(sidebar)?.getAttribute("spacing")).toBe("article");
    sidebar.variant = "seamless";
    await sidebar.updateComplete;
    expect(findFrame(sidebar)?.hasAttribute("spacing")).toBe(false);
    sidebar.variant = "default";
    await sidebar.updateComplete;
    expect(findFrame(sidebar)?.getAttribute("spacing")).toBe("article");
});

test("choosing an item makes only it active", async () => {
    const { items } = await mount(3);
    items[0]!.active = true;
    await items[0]!.updateComplete;

    click(items[2]!);
    await Promise.all(items.map((i) => i.updateComplete));

    expect(items.map((i) => i.active)).toEqual([false, false, true]);
});

test("setting active on an item switches off the one before it", async () => {
    const { items } = await mount(3);
    items[0]!.active = true;
    await items[0]!.updateComplete;

    items[1]!.setAttribute("active", "");
    await items[1]!.updateComplete;

    expect(items.map((i) => i.active)).toEqual([false, true, false]);
});

test("of several items marked active, only one stays", async () => {
    const sidebar = document.createElement("k-sidebar") as KSidebar;
    sidebar.innerHTML = `<k-sidebar-item active></k-sidebar-item><k-sidebar-item active></k-sidebar-item>`;
    document.body.append(sidebar);
    const items = [...sidebar.querySelectorAll("k-sidebar-item")] as KSidebarItem[];
    await Promise.all(items.map((i) => i.updateComplete));

    expect(items.filter((i) => i.active)).toHaveLength(1);
});

test("an item switched off by hand stays off", async () => {
    const { items } = await mount();
    items[0]!.active = true;
    await items[0]!.updateComplete;

    items[0]!.active = false;
    await items[0]!.updateComplete;

    expect(items.map((i) => i.active)).toEqual([false, false]);
});

test("k:before:select is cancelable and carries the item", async () => {
    const { sidebar, items } = await mount();
    let event: KBeforeSelectEvent | undefined;
    sidebar.addEventListener("k:before:select", (e) => (event = e), { once: true });

    click(items[1]!);

    expect(event?.detail.item).toBe(items[1]!);
    expect(event?.cancelable).toBe(true);
    expect(event?.bubbles && event.composed).toBe(true);
});

test("k:after:select fires once the others have switched off", async () => {
    const { sidebar, items } = await mount();
    items[0]!.active = true;
    await items[0]!.updateComplete;
    let activeAtEvent: boolean[] = [];
    sidebar.addEventListener("k:after:select", () => (activeAtEvent = items.map((i) => i.active)), { once: true });

    click(items[1]!);
    await Promise.all(items.map((i) => i.updateComplete));

    expect(activeAtEvent).toEqual([false, true]);
});

test("cancelling k:before:select leaves active alone", async () => {
    const { sidebar, items } = await mount();
    items[0]!.active = true;
    await items[0]!.updateComplete;
    sidebar.addEventListener("k:before:select", (e) => e.preventDefault());

    click(items[1]!);
    await Promise.all(items.map((i) => i.updateComplete));

    expect(items.map((i) => i.active)).toEqual([true, false]);
});

test("a listener above the sidebar can cancel too", async () => {
    const { items } = await mount();
    document.body.addEventListener("k:before:select", (e) => e.preventDefault(), { once: true });

    click(items[1]!);
    await Promise.all(items.map((i) => i.updateComplete));

    expect(items.map((i) => i.active)).toEqual([false, false]);
});

test("choosing an item asks the page to close its drawer unless cancelled or kept open", async () => {
    const { page, sidebar, items } = await mountDirectlyInPage();
    let closes = 0;
    page.addEventListener("k:page:closesidebar", () => closes++);

    click(items[0]!);
    await Promise.resolve();
    expect(closes).toBe(1);

    document.body.addEventListener("k:before:select", (e) => e.preventDefault(), { once: true });
    click(items[1]!);
    await Promise.resolve();
    expect(closes).toBe(1);

    sidebar.pageNoCloseSidebar = true;
    click(items[1]!);
    await Promise.resolve();
    expect(closes).toBe(1);
});

test("a sidebar outside a page's direct children asks no page to close its drawer", async () => {
    const page = document.createElement("k-page");
    const wrapper = document.createElement("div");
    page.append(wrapper);
    document.body.append(page);
    const { items } = await mount(2, wrapper);
    let closes = 0;
    page.addEventListener("k:page:closesidebar", () => closes++);

    click(items[0]!);
    await Promise.resolve();
    expect(closes).toBe(0);
});

test("a passive sidebar doesn't ask the page to close its drawer", async () => {
    const { page, sidebar, items } = await mountDirectlyInPage();
    sidebar.passive = true;
    let closes = 0;
    page.addEventListener("k:page:closesidebar", () => closes++);

    click(items[0]!);
    await Promise.resolve();
    expect(closes).toBe(0);
});

test("a passive item doesn't ask the page to close its drawer, or become active", async () => {
    const { page, items } = await mountDirectlyInPage();
    items[0]!.passive = true;
    let closes = 0;
    page.addEventListener("k:page:closesidebar", () => closes++);

    click(items[0]!);
    await Promise.resolve();
    expect(closes).toBe(0);
    expect(items[0]!.active).toBe(false);
});

test("modified clicks don't change the selection", async () => {
    const { items } = await mount();

    click(items[1]!, { ctrlKey: true });
    click(items[1]!, { button: 1 });

    expect(items.map((i) => i.active)).toEqual([false, false]);
});

test("cancelling the click doesn't stop selection", async () => {
    const { items } = await mount();
    items[1]!.addEventListener("click", (e) => e.preventDefault());

    click(items[1]!);

    expect(items.map((i) => i.active)).toEqual([false, true]);
});

async function mountInPage(pageAttributes = "", sidebarAttributes = "") {
    document.body.innerHTML = `<k-page ${pageAttributes}><k-sidebar slot="sidebar" ${sidebarAttributes}></k-sidebar></k-page>`;
    const page = document.querySelector("k-page") as KPage;
    const sidebar = document.querySelector("k-sidebar") as KSidebar;
    await Promise.all([page.updateComplete, sidebar.updateComplete]);
    return { page, sidebar };
}

function record(target: EventTarget, types: string[]) {
    const fired: string[] = [];
    for (const type of types) target.addEventListener(type, () => fired.push(type));
    return fired;
}

const RAIL_EVENTS = ["k:before:toggle", "k:after:toggle", "k:page:railsidebar", "k:page:unrailsidebar"];

test("a sidebar in a page takes the page's rail as its first value, without events", async () => {
    const fired = record(document, RAIL_EVENTS);
    const { sidebar } = await mountInPage("rail", "");
    expect(sidebar.rail).toBe(true);
    expect(fired.filter((type) => type.startsWith("k:before") || type.startsWith("k:after"))).toEqual([]);
});

test("the page's rail wins over the sidebar's own at the start", async () => {
    const { sidebar } = await mountInPage("", "rail");
    expect(sidebar.rail).toBe(false);
});

test("changing the page's rail narrows the sidebar, through the toggle events", async () => {
    const { page, sidebar } = await mountInPage();
    const fired = record(sidebar, RAIL_EVENTS);
    page.rail = true;
    await Promise.all([page.updateComplete, sidebar.updateComplete]);
    expect(sidebar.rail).toBe(true);
    expect(fired.slice(0, 2)).toEqual(["k:before:toggle", "k:after:toggle"]);
});

test("cancelling k:before:toggle leaves the sidebar as it is, and the state drifts", async () => {
    const { page, sidebar } = await mountInPage();
    sidebar.addEventListener("k:before:toggle", (e) => e.preventDefault());
    page.rail = true;
    await Promise.all([page.updateComplete, sidebar.updateComplete]);
    expect(sidebar.rail).toBe(false);
    expect(page.rail).toBe(true);
});

test("a k:trigger event narrows the sidebar and the page follows", async () => {
    const { page, sidebar } = await mountInPage();
    sidebar.dispatchEvent(new CustomEvent("k:trigger:on"));
    await Promise.all([page.updateComplete, sidebar.updateComplete]);
    expect(sidebar.rail).toBe(true);
    expect(page.rail).toBe(true);

    sidebar.dispatchEvent(new CustomEvent("k:trigger:toggle"));
    await Promise.all([page.updateComplete, sidebar.updateComplete]);
    expect(sidebar.rail).toBe(false);
    expect(page.rail).toBe(false);
});

test("setting the sidebar's rail asks the page to follow", async () => {
    const { page, sidebar } = await mountInPage();
    sidebar.rail = true;
    await Promise.all([page.updateComplete, sidebar.updateComplete]);
    expect(page.rail).toBe(true);
    sidebar.rail = false;
    await Promise.all([page.updateComplete, sidebar.updateComplete]);
    expect(page.rail).toBe(false);
});

test("a change that comes round again fires one pair of toggle events", async () => {
    const { page, sidebar } = await mountInPage();
    const fired = record(sidebar, ["k:before:toggle", "k:after:toggle"]);
    sidebar.dispatchEvent(new CustomEvent("k:trigger:on"));
    await Promise.all([page.updateComplete, sidebar.updateComplete]);
    expect(fired).toEqual(["k:before:toggle", "k:after:toggle"]);
});

test("a k:page:railsidebar event from inside the page sets rail", async () => {
    const { page, sidebar } = await mountInPage();
    sidebar.dispatchEvent(new CustomEvent("k:page:railsidebar", { bubbles: true, composed: true }));
    expect(page.rail).toBe(true);
    sidebar.dispatchEvent(new CustomEvent("k:page:unrailsidebar", { bubbles: true, composed: true }));
    expect(page.rail).toBe(false);
});

test("outside a page, a sidebar rails through its attribute and k:trigger events", async () => {
    const { sidebar } = await mount(0);
    sidebar.dispatchEvent(new CustomEvent("k:trigger:on"));
    expect(sidebar.rail).toBe(true);
    sidebar.rail = false;
    expect(sidebar.rail).toBe(false);
});
