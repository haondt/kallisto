import { beforeEach, expect, test } from "bun:test";
import "../../src/components/tabbed-layout/tabbed-layout.ts";
import type { KTab } from "../../src/components/tab/tab.ts";
import type { KTabbedLayout } from "../../src/components/tabbed-layout/tabbed-layout.ts";
import { KTriggerSelectEvent } from "../../src/core/events/common.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(attributes = "") {
    document.body.innerHTML = `<k-tabbed-layout ${attributes}>
        <k-tab id="one" name="one" active>One</k-tab>
        <k-tab id="two" name="two">Two</k-tab>
        <p slot="one">First panel</p>
        <p slot="two">Second panel</p>
    </k-tabbed-layout>`;
    const layout = document.querySelector("k-tabbed-layout") as KTabbedLayout;
    const tabs = [...document.querySelectorAll("k-tab")] as KTab[];
    await Promise.all([layout.updateComplete, ...tabs.map((tab) => tab.updateComplete)]);
    await layout.shadowRoot?.querySelector("k-tabs")?.updateComplete;
    return { layout, one: tabs[0]!, two: tabs[1]! };
}

// happy-dom doesn't carry a click through the layout's nested slots to the inner `k-tabs`, so the choice starts there, as
// a click would in a browser.
function chooseInTabs(layout: KTabbedLayout, tab: KTab) {
    layout.shadowRoot?.querySelector("k-tabs")?.dispatchEvent(new KTriggerSelectEvent(null, tab));
}

function record(layout: KTabbedLayout) {
    const log: string[] = [];
    for (const type of ["k:before:select", "k:after:select"] as const)
        layout.addEventListener(type, (e) =>
            log.push(`${type} ${e.detail.item.id} ${e.detail.source === layout ? "layout" : "inner"}`),
        );
    return log;
}

test("choosing a tab reports the layout's own events, once", async () => {
    const { layout, one, two } = await mount();
    const log = record(layout);
    chooseInTabs(layout, two);
    expect(one.active).toBe(false);
    expect(two.active).toBe(true);
    expect(log).toEqual(["k:before:select two layout", "k:after:select two layout"]);
});

test("cancelling the layout's request keeps the tabs as they are", async () => {
    const { layout, one, two } = await mount();
    layout.addEventListener("k:before:select", (e) => e.preventDefault());
    const log = record(layout);
    chooseInTabs(layout, two);
    expect(one.active).toBe(true);
    expect(two.active).toBe(false);
    expect(log).toEqual(["k:before:select two layout"]);
});

test("a passive layout fires the request and keeps the tabs as they are", async () => {
    const { layout, one, two } = await mount("data-k-passive");
    const log = record(layout);
    chooseInTabs(layout, two);
    expect(one.active).toBe(true);
    expect(two.active).toBe(false);
    expect(log).toEqual(["k:before:select two layout"]);
});

test("a trigger sent to the layout finds its items from the layout", async () => {
    const { layout, one, two } = await mount();
    const log = record(layout);
    layout.dispatchEvent(new KTriggerSelectEvent(null, "#two"));
    expect(one.active).toBe(false);
    expect(two.active).toBe(true);
    expect(log).toEqual(["k:before:select two layout", "k:after:select two layout"]);
});

test("a trigger sent to a passive layout fires the request only", async () => {
    const { layout, two } = await mount("data-k-passive");
    const log = record(layout);
    layout.dispatchEvent(new KTriggerSelectEvent(null, two));
    expect(two.active).toBe(false);
    expect(log).toEqual(["k:before:select two layout"]);
});

test("a layout with no active tab activates the first", async () => {
    document.body.innerHTML = `<k-tabbed-layout><k-tab name="one">One</k-tab><k-tab name="two">Two</k-tab></k-tabbed-layout>`;
    const [one, two] = [...document.querySelectorAll("k-tab")] as KTab[];
    await Promise.resolve();
    expect(one!.hasAttribute("active")).toBe(true);
    expect(two!.hasAttribute("active")).toBe(false);
});

test("a layout with several active tabs keeps the first", async () => {
    document.body.innerHTML = `<k-tabbed-layout><k-tab name="one">One</k-tab><k-tab name="two" active>Two</k-tab><k-tab name="three" active>Three</k-tab></k-tabbed-layout>`;
    const tabs = [...document.querySelectorAll("k-tab")];
    await Promise.resolve();
    expect(tabs.map((tab) => tab.hasAttribute("active"))).toEqual([false, true, false]);
});

test("removing the active tab activates the first remaining one", async () => {
    const { layout, one, two } = await mount();
    one.remove();
    await new Promise((resolve) => setTimeout(resolve));
    expect(two.hasAttribute("active")).toBe(true);
    expect(layout.active).toBe("two");
});

test("activating a second tab directly leaves one active", async () => {
    const { layout, one, two } = await mount();
    two.setAttribute("active", "");
    await new Promise((resolve) => setTimeout(resolve));
    expect(one.hasAttribute("active")).toBe(true);
    expect(two.hasAttribute("active")).toBe(false);
    expect(layout.active).toBe("one");
});

test("a layout with no tabs has nothing active", async () => {
    document.body.innerHTML = `<k-tabbed-layout></k-tabbed-layout>`;
    const layout = document.querySelector("k-tabbed-layout") as KTabbedLayout;
    await layout.updateComplete;
    expect(layout.active).toBe("");
});

test("the multi attribute has no effect", async () => {
    const { layout, one, two } = await mount("multi");
    chooseInTabs(layout, two);
    expect(one.active).toBe(false);
    expect(two.active).toBe(true);
    expect(layout.shadowRoot?.querySelector("k-tabs")?.hasAttribute("multi")).toBe(false);
});
