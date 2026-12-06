import { beforeEach, expect, test } from "bun:test";
import "../../src/components/sidebar/sidebar.ts";
import "../../src/components/sidebar-section/sidebar-section.ts";
import type { KSidebarSection } from "../../src/components/sidebar-section/sidebar-section.ts";
import type { KAfterToggleEvent, KBeforeToggleEvent } from "../../src/core/events/common.ts";

beforeEach(() => {
    (window as unknown as { happyDOM: { setViewport(viewport: { width: number }): void } }).happyDOM.setViewport({
        width: 1400,
    });
    document.body.innerHTML = "";
});

async function mount(attrs = 'label="Mail" collapsible', sidebarAttrs = "") {
    document.body.innerHTML = `<k-sidebar ${sidebarAttrs}><k-sidebar-section ${attrs}><span>item</span></k-sidebar-section></k-sidebar>`;
    const el = document.querySelector("k-sidebar-section") as KSidebarSection;
    await document.querySelector("k-sidebar")!.updateComplete;
    await el.updateComplete;
    return el;
}

function inner(el: KSidebarSection) {
    return el.shadowRoot!.querySelector("k-section")!;
}

test("it is an indented k-section around a column of items", async () => {
    const el = await mount();

    expect(inner(el).hasAttribute("indent")).toBe(true);
    expect(inner(el).getAttribute("label")).toBe("Mail");
    expect(inner(el).hasAttribute("collapsible")).toBe(true);
    expect(inner(el).querySelector("k-lite-frame[flex=column][gap=line] > slot")).not.toBeNull();
});

test("collapsed is passed down", async () => {
    const el = await mount('label="Mail" collapsible collapsed');

    expect(inner(el).hasAttribute("collapsed")).toBe(true);
});

test("a header click collapses it and fires k:before:toggle from the sidebar section", async () => {
    const el = await mount();
    const events: KBeforeToggleEvent[] = [];
    document.body.addEventListener("k:before:toggle", (e) => events.push(e));

    inner(el).shadowRoot!.querySelector<HTMLElement>(".header")!.click();
    await el.updateComplete;

    expect(events.length).toBe(1);
    expect(events[0]!.target).toBe(el);
    expect(events[0]!.detail.state).toBe("off");
    expect(el.collapsed).toBe(true);
});

test("toggling a section inside another leaves the outer one open", async () => {
    document.body.innerHTML =
        '<k-sidebar-section label="Forms" collapsible><k-sidebar-section label="Controls" collapsible><span>item</span></k-sidebar-section></k-sidebar-section>';
    const [outer, nested] = [...document.querySelectorAll<KSidebarSection>("k-sidebar-section")];
    await Promise.all([outer!.updateComplete, nested!.updateComplete]);

    inner(nested!).shadowRoot!.querySelector<HTMLElement>(".header")!.click();
    await nested!.updateComplete;

    expect(nested!.collapsed).toBe(true);
    expect(outer!.collapsed).toBe(false);
});

test("cancelling k:before:toggle keeps it open", async () => {
    const el = await mount();
    el.addEventListener("k:before:toggle", (e) => e.preventDefault());

    inner(el).shadowRoot!.querySelector<HTMLElement>(".header")!.click();
    await el.updateComplete;

    expect(el.collapsed).toBe(false);
});

test("in the rail the title becomes a dot with a tooltip, and the items stay", async () => {
    const el = await mount('label="Mail" collapsible', "rail");
    await el.updateComplete;

    expect(el.shadowRoot!.querySelector("k-section")).toBeNull();
    expect(el.shadowRoot!.querySelector(".dot k-icon")!.getAttribute("name")).toBe("dot");
    expect(el.shadowRoot!.querySelector(".dot k-tooltip")!.getAttribute("text")).toBe("Mail");
    expect(el.shadowRoot!.querySelector(".dot .label")!.textContent).toBe("Mail");
    expect(el.shadowRoot!.querySelector("slot")).not.toBeNull();
});

test("in the rail a section without a title has no dot", async () => {
    const el = await mount("", "rail");
    await el.updateComplete;

    expect(el.shadowRoot!.querySelector(".dot")).toBeNull();
    expect(el.shadowRoot!.querySelector("slot")).not.toBeNull();
});

test("passive fires k:before:toggle from the sidebar section but keeps it open", async () => {
    const el = await mount();
    el.passive = true;
    const events: KBeforeToggleEvent[] = [];
    el.addEventListener("k:before:toggle", (e) => events.push(e));

    inner(el).shadowRoot!.querySelector<HTMLElement>(".header")!.click();
    await el.updateComplete;

    expect(events.length).toBe(1);
    expect(el.collapsed).toBe(false);
});

test("k:after:toggle is fired once, from the sidebar section, after it has collapsed", async () => {
    const el = await mount();
    const events: KAfterToggleEvent[] = [];
    const states: boolean[] = [];
    document.body.addEventListener("k:after:toggle", (e) => {
        events.push(e);
        states.push((e.detail.state === "off") === el.collapsed);
    });

    inner(el).shadowRoot!.querySelector<HTMLElement>(".header")!.click();
    await el.updateComplete;

    expect(events.length).toBe(1);
    expect(events[0]!.target).toBe(el);
    expect(events[0]!.detail.state).toBe("off");
    expect(states).toEqual([true]);
});

test("no k:after:toggle when the toggle is cancelled", async () => {
    const el = await mount();
    let fired = 0;
    el.addEventListener("k:before:toggle", (e) => e.preventDefault());
    document.body.addEventListener("k:after:toggle", () => fired++);

    inner(el).shadowRoot!.querySelector<HTMLElement>(".header")!.click();
    await el.updateComplete;

    expect(fired).toBe(0);
});
