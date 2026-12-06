import { beforeEach, expect, test } from "bun:test";
import "../../src/components/menu/menu.ts";
import {
    KBeforeOffEvent,
    KTriggerOffEvent,
    KTriggerOnEvent,
    KTriggerToggleEvent,
} from "../../src/core/events/common.ts";
import "../../src/components/menu-item/menu-item.ts";
import type { KMenu } from "../../src/components/menu/menu.ts";
import type { KMenuItem } from "../../src/components/menu-item/menu-item.ts";
import type { KPopover } from "../../src/components/popover/popover.ts";

// happy-dom has no popover API.
HTMLElement.prototype.showPopover ??= () => {};
HTMLElement.prototype.hidePopover ??= () => {};

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount() {
    const menu = document.createElement("k-menu") as KMenu;
    menu.setAttribute("toggle", "click");
    menu.innerHTML = `<button slot="anchor">Open</button><k-menu-item toggleable>One</k-menu-item><k-menu-item>Two</k-menu-item>`;
    document.body.append(menu);
    const items = [...menu.querySelectorAll("k-menu-item")] as KMenuItem[];
    await Promise.all([menu.updateComplete, ...items.map((i) => i.updateComplete)]);
    menu.open = true;
    await menu.updateComplete;
    return { menu, items };
}

test("choosing an item fires the select events on it, toggles it and closes the menu", async () => {
    const { menu, items } = await mount();
    const seen: string[] = [];
    menu.addEventListener("k:before:select", (e) => seen.push(`before:${e.detail.state}`));
    menu.addEventListener("k:after:select", (e) => seen.push(`after:${e.detail.state}`));

    items[0]!.click();

    expect(seen).toEqual(["before:active", "after:active"]);
    expect(items[0]!.active).toBe(true);
    expect(menu.open).toBe(false);
});

test("cancelling k:before:select leaves the item alone and the menu open", async () => {
    const { menu, items } = await mount();
    menu.addEventListener("k:before:select", (e) => e.preventDefault());

    items[0]!.click();

    expect(items[0]!.active).toBe(false);
    expect(menu.open).toBe(true);
});

test("the menu flips by default, and stays on its side with noflip", async () => {
    const { menu } = await mount();
    const popover = menu.shadowRoot!.querySelector("k-popover")!;
    expect(popover.getAttribute("fit")).toBe("flip");
    expect(popover.getAttribute("overflow")).toBe("spill");

    menu.noflip = true;
    await menu.updateComplete;
    expect(popover.getAttribute("fit")).toBe("none");
});

test("the menu's popover closes on scroll, and the menu closes with it", async () => {
    const { menu } = await mount();
    const popover = menu.shadowRoot!.querySelector("k-popover")!;
    expect(popover.hasAttribute("closeonscroll")).toBe(true);

    menu.open = true;
    await menu.updateComplete;
    const reasons: (string | null)[] = [];
    menu.addEventListener("k:before:off", (e) => reasons.push(e.detail.reason));
    popover.dispatchEvent(new KBeforeOffEvent(popover, "scroll"));

    expect(reasons).toEqual(["scroll"]);
    expect(menu.open).toBe(false);
});

test("the anchor fires the on and off events around opening and closing the menu", async () => {
    const { menu } = await mount();
    const anchor = menu.querySelector<HTMLElement>("[slot=anchor]")!;
    const seen: string[] = [];
    for (const type of ["k:before:on", "k:after:on", "k:before:off", "k:after:off"])
        menu.addEventListener(type, () => seen.push(type));

    anchor.click();
    anchor.click();

    expect(seen).toEqual(["k:before:off", "k:after:off", "k:before:on", "k:after:on"]);
    expect(menu.open).toBe(true);
});

test("a passive menu fires the request events and stays as it is", async () => {
    const { menu } = await mount();
    menu.passive = true;
    const anchor = menu.querySelector<HTMLElement>("[slot=anchor]")!;
    const seen: string[] = [];
    for (const type of ["k:before:on", "k:after:on", "k:before:off", "k:after:off"])
        menu.addEventListener(type, () => seen.push(type));

    anchor.click();
    expect(menu.open).toBe(true);
    menu.open = false;
    await menu.updateComplete;
    anchor.click();

    expect(seen).toEqual(["k:before:off", "k:before:on"]);
    expect(menu.open).toBe(false);
});

test("an anchor outside the menu opens it, and pressing it doesn't count as pressing outside", async () => {
    document.body.innerHTML = `<button id="opener">Open</button><k-menu anchor="#opener" toggle="click"><k-menu-item>One</k-menu-item></k-menu>`;
    const menu = document.querySelector("k-menu") as KMenu;
    await menu.updateComplete;

    document.querySelector<HTMLElement>("#opener")!.click();
    await menu.updateComplete;
    expect(menu.open).toBe(true);
    expect(document.querySelector("#opener")!.getAttribute("aria-expanded")).toBe("true");

    document
        .querySelector("#opener")!
        .dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));
    expect(menu.open).toBe(true);

    document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));
    await menu.updateComplete;
    expect(menu.open).toBe(false);
});

test("show, hide and toggle name the events on the anchor that open and close the menu", async () => {
    const { menu } = await mount();
    menu.removeAttribute("toggle");
    menu.open = false;
    menu.setAttribute("show", "dblclick focus");
    menu.setAttribute("hide", "contextmenu");
    await menu.updateComplete;
    const anchor = menu.querySelector<HTMLElement>("[slot=anchor]")!;

    anchor.click();
    expect(menu.open).toBe(false);
    anchor.dispatchEvent(new MouseEvent("dblclick"));
    expect(menu.open).toBe(true);
    anchor.dispatchEvent(new MouseEvent("dblclick"));
    expect(menu.open).toBe(true);
    anchor.dispatchEvent(new MouseEvent("contextmenu"));
    expect(menu.open).toBe(false);
    anchor.dispatchEvent(new MouseEvent("contextmenu"));
    expect(menu.open).toBe(false);
});

test("a menu with none of show, hide or toggle ignores its anchor", async () => {
    const { menu } = await mount();
    menu.removeAttribute("toggle");
    menu.open = false;
    await menu.updateComplete;

    menu.querySelector<HTMLElement>("[slot=anchor]")!.click();

    expect(menu.open).toBe(false);
});

test("atpointer opens the menu at the pointer of the event, and beside the anchor without one", async () => {
    const { menu } = await mount();
    menu.setAttribute("show", "contextmenu");
    menu.atpointer = true;
    menu.open = false;
    await menu.updateComplete;
    const anchor = menu.querySelector<HTMLElement>("[slot=anchor]")!;
    const popover = menu.shadowRoot!.querySelector("k-popover")!;

    anchor.dispatchEvent(new MouseEvent("contextmenu", { clientX: 40, clientY: 70 }));
    await menu.updateComplete;
    expect([menu.open, popover.anchorpoint]).toEqual([true, { x: 40, y: 70 }]);

    anchor.dispatchEvent(new MouseEvent("contextmenu", { clientX: 90, clientY: 20 }));
    await menu.updateComplete;
    expect([menu.open, popover.anchorpoint]).toEqual([true, { x: 90, y: 20 }]);

    menu.open = false;
    anchor.dispatchEvent(new MouseEvent("contextmenu"));
    await menu.updateComplete;
    expect([popover.anchor === anchor, popover.anchorpoint]).toEqual([true, null]);
});

test("a menu at the pointer fits the window alone, and a menu beside its anchor fits the scroll container too", async () => {
    const { menu } = await mount();
    menu.setAttribute("show", "contextmenu");
    menu.atpointer = true;
    menu.open = false;
    await menu.updateComplete;
    const anchor = menu.querySelector<HTMLElement>("[slot=anchor]")!;
    const popover = menu.shadowRoot!.querySelector<KPopover>("k-popover")!;
    expect([popover.fit, popover.fitWindowX, popover.fitWindowY]).toEqual(["flip", null, null]);

    anchor.dispatchEvent(new MouseEvent("contextmenu", { clientX: 40, clientY: 70 }));
    await menu.updateComplete;
    expect([popover.fit, popover.fitWindowX, popover.fitWindowY]).toEqual(["none", "shift", "flip"]);

    menu.noflip = true;
    await menu.updateComplete;
    expect(popover.fitWindowY).toBe("none");

    menu.open = false;
    anchor.dispatchEvent(new MouseEvent("contextmenu"));
    await menu.updateComplete;
    expect([popover.fit, popover.fitWindowX, popover.fitWindowY]).toEqual(["none", null, null]);
});

test("after a swap replaced the anchor, the menu is opened by the new one", async () => {
    document.body.innerHTML = `<button id="opener">Open</button><k-menu anchor="#opener" toggle="click"><k-menu-item>One</k-menu-item></k-menu>`;
    const menu = document.querySelector("k-menu") as KMenu;
    await menu.updateComplete;
    document.querySelector("#opener")!.outerHTML = `<button id="opener">Open again</button>`;

    menu.swapCompletedCallback();
    await menu.updateComplete;
    document.querySelector<HTMLElement>("#opener")!.click();

    expect(menu.open).toBe(true);
    expect(document.querySelector("#opener")!.getAttribute("aria-haspopup")).toBe("menu");
});

test("a moved menu is still opened by its anchor", async () => {
    const { menu } = await mount();
    menu.open = false;
    await menu.updateComplete;
    const elsewhere = document.createElement("div");
    document.body.append(elsewhere);
    elsewhere.append(menu);
    await menu.updateComplete;

    menu.querySelector("button")!.click();
    await menu.updateComplete;

    expect(menu.open).toBe(true);
});

test("k:trigger:on, k:trigger:off and k:trigger:toggle open and close it through the on and off events", async () => {
    const { menu } = await mount();
    menu.open = false;
    await menu.updateComplete;
    const seen: string[] = [];
    for (const type of ["k:before:on", "k:after:on", "k:before:off", "k:after:off"])
        menu.addEventListener(type, () => seen.push(type));

    menu.dispatchEvent(new KTriggerOnEvent(null));
    expect(menu.open).toBe(true);
    menu.dispatchEvent(new KTriggerOffEvent(null));
    expect(menu.open).toBe(false);
    menu.dispatchEvent(new KTriggerToggleEvent(null));
    expect(menu.open).toBe(true);
    expect(seen).toEqual(["k:before:on", "k:after:on", "k:before:off", "k:after:off", "k:before:on", "k:after:on"]);
});

test("a passive menu fires the request event for a trigger and stays as it is", async () => {
    const { menu } = await mount();
    menu.passive = true;
    const seen: string[] = [];
    for (const type of ["k:before:off", "k:after:off"]) menu.addEventListener(type, () => seen.push(type));

    menu.dispatchEvent(new KTriggerOffEvent(null));
    expect(seen).toEqual(["k:before:off"]);
    expect(menu.open).toBe(true);
});

test("Escape closes the menu with the reason escape, and the anchor has focus before k:after:off fires", async () => {
    const { menu } = await mount();
    const anchor = menu.querySelector<HTMLElement>("[slot=anchor]")!;
    const seen: unknown[] = [];
    menu.addEventListener("k:before:off", (e) => seen.push((e as KBeforeOffEvent).detail.reason));
    menu.addEventListener("k:after:off", (e) =>
        seen.push((e as CustomEvent).detail.reason, document.activeElement === anchor),
    );

    menu.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true }));

    expect(seen).toEqual(["escape", "escape", true]);
});

test("choosing an item closes the menu with the reason select, and the anchor has focus before k:after:off fires", async () => {
    const { menu, items } = await mount();
    const anchor = menu.querySelector<HTMLElement>("[slot=anchor]")!;
    const seen: unknown[] = [];
    menu.addEventListener("k:after:off", (e) =>
        seen.push((e as CustomEvent).detail.reason, document.activeElement === anchor),
    );

    items[1]!.click();

    expect(seen).toEqual(["select", true]);
});

test("a press outside closes the menu without taking focus from where it went", async () => {
    document.body.insertAdjacentHTML("beforeend", `<input id="elsewhere">`);
    const { menu } = await mount();
    const elsewhere = document.querySelector<HTMLInputElement>("#elsewhere")!;
    elsewhere.focus();

    document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));

    expect(menu.open).toBe(false);
    expect(document.activeElement).toBe(elsewhere);
});

test("a k:trigger:on sent to a menu that is open at the pointer leaves it there, and one sent after it closed opens it beside the anchor", async () => {
    const { menu } = await mount();
    menu.setAttribute("show", "contextmenu");
    menu.atpointer = true;
    menu.open = false;
    await menu.updateComplete;
    const anchor = menu.querySelector<HTMLElement>("[slot=anchor]")!;
    const popover = menu.shadowRoot!.querySelector("k-popover")!;
    anchor.dispatchEvent(new MouseEvent("contextmenu", { clientX: 40, clientY: 70 }));
    await menu.updateComplete;

    menu.dispatchEvent(new KTriggerOnEvent(menu));
    await menu.updateComplete;
    expect(popover.anchorpoint).toEqual({ x: 40, y: 70 });

    menu.open = false;
    await menu.updateComplete;
    menu.dispatchEvent(new KTriggerOnEvent(menu));
    await menu.updateComplete;
    expect([menu.open, popover.anchorpoint]).toEqual([true, null]);
});
