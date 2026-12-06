import { beforeEach, expect, test } from "bun:test";
import "../../src/components/context-menu/context-menu.ts";
import "../../src/components/menu-item/menu-item.ts";
import type { KContextMenu } from "../../src/components/context-menu/context-menu.ts";
import { KTriggerOffEvent, KTriggerOnEvent, KTriggerToggleEvent } from "../../src/core/events/common.ts";

// happy-dom has no popover API.
HTMLElement.prototype.showPopover ??= () => {};
HTMLElement.prototype.hidePopover ??= () => {};

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount() {
    document.body.innerHTML = `<div id="region"><k-context-menu anchor="#region"><k-menu-item>One</k-menu-item></k-context-menu></div>`;
    const menu = document.querySelector("k-context-menu") as KContextMenu;
    await menu.updateComplete;
    await menu.updateComplete;
    return { menu, region: document.querySelector<HTMLElement>("#region")! };
}

function rightClick(target: HTMLElement) {
    const event = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 30, clientY: 50 });
    target.dispatchEvent(event);
    return event;
}

test("a right-click on the anchor opens the menu and replaces the browser's menu", async () => {
    const { menu, region } = await mount();
    const seen: string[] = [];
    for (const type of ["k:before:on", "k:after:on"]) menu.addEventListener(type, () => seen.push(type));

    const event = rightClick(region);
    await menu.updateComplete;

    expect(event.defaultPrevented).toBe(true);
    expect(seen).toEqual(["k:before:on", "k:after:on"]);
    expect(menu.open).toBe(true);
});

test("a passive context menu fires the request event, stays closed and still replaces the browser's menu", async () => {
    const { menu, region } = await mount();
    menu.passive = true;
    await menu.updateComplete;
    const seen: string[] = [];
    for (const type of ["k:before:on", "k:after:on"]) menu.addEventListener(type, () => seen.push(type));

    const event = rightClick(region);
    await menu.updateComplete;

    expect(event.defaultPrevented).toBe(true);
    expect(seen).toEqual(["k:before:on"]);
    expect(menu.open).toBe(false);
});

test("k:trigger:on, k:trigger:off and k:trigger:toggle are passed on to the menu", async () => {
    const { menu } = await mount();
    const seen: string[] = [];
    for (const type of ["k:before:on", "k:after:on", "k:before:off", "k:after:off"])
        menu.addEventListener(type, () => seen.push(type));

    menu.dispatchEvent(new KTriggerOnEvent(null));
    await menu.updateComplete;
    expect(menu.open).toBe(true);
    menu.dispatchEvent(new KTriggerOffEvent(null));
    await menu.updateComplete;
    expect(menu.open).toBe(false);
    menu.dispatchEvent(new KTriggerToggleEvent(null));
    await menu.updateComplete;
    expect(menu.open).toBe(true);
    expect(seen).toEqual(["k:before:on", "k:after:on", "k:before:off", "k:after:off", "k:before:on", "k:after:on"]);
});

test("a passive context menu fires the request event for a trigger and stays closed", async () => {
    const { menu } = await mount();
    menu.passive = true;
    await menu.updateComplete;
    const seen: string[] = [];
    for (const type of ["k:before:on", "k:after:on"]) menu.addEventListener(type, () => seen.push(type));

    menu.dispatchEvent(new KTriggerOnEvent(null));
    await menu.updateComplete;
    expect(seen).toEqual(["k:before:on"]);
    expect(menu.open).toBe(false);
});

test("a moved context menu still replaces the browser's menu on its anchor", async () => {
    const { menu, region } = await mount();
    const elsewhere = document.createElement("div");
    region.append(elsewhere);
    elsewhere.append(menu);
    await menu.updateComplete;

    expect(rightClick(region).defaultPrevented).toBe(true);
});
