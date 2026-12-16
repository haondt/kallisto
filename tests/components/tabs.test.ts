import { beforeEach, expect, test } from "bun:test";
import "../../src/components/tabs/tabs.ts";
import type { KTab } from "../../src/components/tab/tab.ts";
import type { KTabs } from "../../src/components/tabs/tabs.ts";
import { KTriggerSelectEvent } from "../../src/core/events/common.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(attributes = "") {
    document.body.innerHTML = `<k-tabs ${attributes}>
        <k-tab id="one" active>One</k-tab>
        <k-tab id="two">Two</k-tab>
        <k-tab id="three">Three</k-tab>
    </k-tabs><k-tab id="stray">Stray</k-tab>`;
    const tabs = document.querySelector("k-tabs") as KTabs;
    const items = [...document.querySelectorAll("k-tab")] as KTab[];
    await Promise.all([tabs.updateComplete, ...items.map((item) => item.updateComplete)]);
    return { tabs, one: items[0]!, two: items[1]!, three: items[2]!, stray: items[3]! };
}

function click(tab: KTab) {
    tab.shadowRoot?.querySelector("button")?.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
}

function record(tabs: KTabs) {
    const log: string[] = [];
    for (const type of ["k:before:select", "k:after:select"] as const)
        tabs.addEventListener(type, (e) => log.push(`${type} ${e.detail.item.id} ${e.detail.state}`));
    return log;
}

test("clicking a tab makes only it active", async () => {
    const { tabs, one, two } = await mount();
    const log = record(tabs);
    click(two);
    expect(one.active).toBe(false);
    expect(two.active).toBe(true);
    expect(log).toEqual(["k:before:select two active", "k:after:select two active"]);
});

test("clicking a tab in a multi group flips it", async () => {
    const { tabs, one, two } = await mount("multi");
    click(two);
    click(one);
    expect(one.active).toBe(false);
    expect(two.active).toBe(true);
    expect(tabs.multi).toBe(true);
});

test("cancelling the request keeps the tabs as they are", async () => {
    const { tabs, one, two } = await mount();
    tabs.addEventListener("k:before:select", (e) => e.preventDefault());
    const log = record(tabs);
    click(two);
    expect(one.active).toBe(true);
    expect(two.active).toBe(false);
    expect(log).toEqual(["k:before:select two active"]);
});

test("a passive group fires the request event and stays as it is", async () => {
    const { tabs, one, two } = await mount("data-k-passive");
    const log = record(tabs);
    click(two);
    expect(one.active).toBe(true);
    expect(two.active).toBe(false);
    expect(log).toEqual(["k:before:select two active"]);
});

test("a trigger selects an element", async () => {
    const { tabs, one, three } = await mount();
    const log = record(tabs);
    tabs.dispatchEvent(new KTriggerSelectEvent(null, three));
    expect(one.active).toBe(false);
    expect(three.active).toBe(true);
    expect(log).toEqual(["k:before:select three active", "k:after:select three active"]);
});

test("a trigger selects a tab by extended selector", async () => {
    const { tabs, three } = await mount();
    tabs.dispatchEvent(new KTriggerSelectEvent(null, "descendant #three"));
    expect(three.active).toBe(true);
});

test("a trigger fires no events for a tab that is already active", async () => {
    const { tabs, one } = await mount();
    const log = record(tabs);
    tabs.dispatchEvent(new KTriggerSelectEvent(null, one));
    expect(log).toEqual([]);
});

test("a trigger fires no events for a tab in a multi group that is already inactive", async () => {
    const { tabs, two } = await mount("multi");
    const log = record(tabs);
    tabs.dispatchEvent(new KTriggerSelectEvent(null, two, "inactive"));
    expect(log).toEqual([]);
});

test("clicking the active tab of a single group fires no events", async () => {
    const { tabs, one } = await mount();
    const log = record(tabs);
    one.click();
    expect(log).toEqual([]);
});

test("a single group selects only the first match, and ignores inactive", async () => {
    const { tabs, one, two, three } = await mount();
    tabs.dispatchEvent(new KTriggerSelectEvent(null, [two, three]));
    expect(two.active).toBe(true);
    expect(three.active).toBe(false);
    tabs.dispatchEvent(new KTriggerSelectEvent(null, one, "inactive"));
    expect(two.active).toBe(true);
});

test("a multi group handles every match, and skips anything that isn't its tab", async () => {
    const { tabs, one, two, three, stray } = await mount("multi");
    tabs.dispatchEvent(new KTriggerSelectEvent(null, [stray, two, "#three", "#stray"]));
    expect(two.active).toBe(true);
    expect(three.active).toBe(true);
    expect(stray.active).toBe(false);
    tabs.dispatchEvent(new KTriggerSelectEvent(null, [one, two], "inactive"));
    expect(one.active).toBe(false);
    expect(two.active).toBe(false);
});

test("a trigger with no match or an invalid selector does nothing", async () => {
    const { tabs, one } = await mount();
    const log = record(tabs);
    tabs.dispatchEvent(new KTriggerSelectEvent(null, "#missing"));
    tabs.dispatchEvent(new KTriggerSelectEvent(null, "[[["));
    expect(one.active).toBe(true);
    expect(log).toEqual([]);
});

test("a passive group fires the request event for a trigger and stays as it is", async () => {
    const { tabs, one, two } = await mount("data-k-passive");
    const log = record(tabs);
    tabs.dispatchEvent(new KTriggerSelectEvent(null, two));
    expect(one.active).toBe(true);
    expect(log).toEqual(["k:before:select two active"]);
});
