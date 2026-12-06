import { expect, test } from "bun:test";
import "../../src/components/chip/chip.ts";
import "../../src/components/section/section.ts";
import "../../src/components/sidebar/sidebar.ts";
import "../../src/components/sidebar-item/sidebar-item.ts";
import "../../src/components/tab/tab.ts";
import "../../src/components/tabs/tabs.ts";
import type { KChip } from "../../src/components/chip/chip.ts";
import type { KSection } from "../../src/components/section/section.ts";
import type { KSidebar } from "../../src/components/sidebar/sidebar.ts";
import type { KSidebarItem } from "../../src/components/sidebar-item/sidebar-item.ts";
import type { KTab } from "../../src/components/tab/tab.ts";
import type { KTabs } from "../../src/components/tabs/tabs.ts";
import type { KallistoAfterEvent, KallistoEvent } from "../../src/core/events/base.ts";
import {
    KAfterDeleteEvent,
    KAfterSelectEvent,
    KAfterToggleEvent,
    KAfterValidateEvent,
    KBeforeDeleteEvent,
    KBeforeSelectEvent,
    KBeforeToggleEvent,
} from "../../src/core/events/common.ts";

const item = {} as KSidebarItem;
const tab = {} as KTab;
const chip = {} as KChip;

const cases: [string, KallistoEvent<object>, string, unknown][] = [
    [
        "KBeforeSelectEvent for a sidebar item",
        new KBeforeSelectEvent(null, item, "active"),
        "k:before:select",
        { source: null, item, state: "active" },
    ],
    [
        "KBeforeSelectEvent for a tab",
        new KBeforeSelectEvent(null, tab, "inactive"),
        "k:before:select",
        { source: null, item: tab, state: "inactive" },
    ],
    [
        "KBeforeToggleEvent",
        new KBeforeToggleEvent(null, "on"),
        "k:before:toggle",
        { source: null, state: "on", reason: null },
    ],
    ["KBeforeDeleteEvent", new KBeforeDeleteEvent(null, chip), "k:before:delete", { source: null, item: chip }],
];

const afterCases: [string, KallistoAfterEvent<object>, string, unknown][] = [
    [
        "KAfterSelectEvent",
        new KAfterSelectEvent(null, tab, "active"),
        "k:after:select",
        { source: null, item: tab, state: "active" },
    ],
    [
        "KAfterToggleEvent",
        new KAfterToggleEvent(null, "on"),
        "k:after:toggle",
        { source: null, state: "on", reason: null },
    ],
    ["KAfterDeleteEvent", new KAfterDeleteEvent(null, chip), "k:after:delete", { source: null, item: chip }],
    [
        "KAfterValidateEvent",
        new KAfterValidateEvent(null, false, [{ flag: "valueMissing", message: "Required" }], true),
        "k:after:validate",
        {
            source: null,
            valid: false,
            reportedProblems: [{ flag: "valueMissing", message: "Required" }],
            requestsFocus: true,
        },
    ],
];

for (const [name, event, type, detail] of afterCases) {
    test(`${name} is ${type}, carries its detail, and bubbles out of shadow roots but can't be cancelled`, () => {
        expect(event).toBeInstanceOf(CustomEvent);
        expect(event.type).toBe(type);
        expect(event.detail as unknown).toEqual(detail);
        expect([event.bubbles, event.composed, event.cancelable]).toEqual([true, true, false]);
    });
}

for (const [name, event, type, detail] of cases) {
    test(`${name} is ${type}, carries its detail, and bubbles out of shadow roots and can be cancelled`, () => {
        expect(event).toBeInstanceOf(CustomEvent);
        expect(event.type).toBe(type);
        expect(event.detail as unknown).toEqual(detail);
        expect([event.bubbles, event.composed, event.cancelable]).toEqual([true, true, true]);
    });
}

test("each component dispatches its event class", async () => {
    const sidebar = document.createElement("k-sidebar") as KSidebar;
    sidebar.innerHTML = `<k-sidebar-item href="#a">A</k-sidebar-item>`;
    const tabs = document.createElement("k-tabs") as KTabs;
    tabs.innerHTML = `<k-tab>A</k-tab>`;
    const section = document.createElement("k-section") as KSection;
    section.setAttribute("collapsible", "");
    const chipEl = document.createElement("k-chip") as KChip;
    chipEl.setAttribute("deletable", "");
    document.body.append(sidebar, tabs, section, chipEl);
    await Promise.all([sidebar.updateComplete, tabs.updateComplete, section.updateComplete, chipEl.updateComplete]);

    const seen: Event[] = [];
    const listeners = new AbortController();
    for (const type of ["k:before:select", "k:before:toggle", "k:before:delete"]) {
        document.addEventListener(
            type,
            (e) => {
                seen.push(e);
                e.preventDefault();
            },
            { signal: listeners.signal },
        );
    }
    const item = sidebar.querySelector("k-sidebar-item")!;
    await (item as KSidebarItem).updateComplete;
    item.shadowRoot!.querySelector("a")!.click();
    const tabEl = tabs.querySelector("k-tab") as KTab;
    await tabEl.updateComplete;
    tabEl.shadowRoot!.querySelector("button")!.click();
    section.shadowRoot!.querySelector<HTMLElement>("button")!.click();
    chipEl.shadowRoot!.querySelector<HTMLElement>("button")!.click();

    listeners.abort();
    expect(seen.map((e) => e.constructor)).toEqual([
        KBeforeSelectEvent,
        KBeforeSelectEvent,
        KBeforeToggleEvent,
        KBeforeDeleteEvent,
    ]);
});
