import { beforeEach, expect, test } from "bun:test";
import "../../src/components/popover/popover.ts";
import type { KPopover } from "../../src/components/popover/popover.ts";
import { KTriggerOffEvent, KTriggerOnEvent, KTriggerToggleEvent } from "../../src/core/events/common.ts";

// happy-dom has no popover API.
HTMLElement.prototype.showPopover ??= () => {};
HTMLElement.prototype.hidePopover ??= () => {};

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(attributes = "") {
    document.body.innerHTML = `<k-popover ${attributes}><button slot="anchor">Anchor</button>Content</k-popover>`;
    const popover = document.querySelector("k-popover") as KPopover;
    await popover.updateComplete;
    return popover;
}

function listen(popover: KPopover) {
    const seen: string[] = [];
    for (const type of ["k:before:on", "k:after:on", "k:before:off", "k:after:off"])
        popover.addEventListener(type, () => seen.push(type));
    return seen;
}

test("k:trigger:on and k:trigger:off open and close it through the on and off events", async () => {
    const popover = await mount();
    const seen = listen(popover);

    popover.dispatchEvent(new KTriggerOnEvent(null));
    expect(popover.open).toBe(true);
    popover.dispatchEvent(new KTriggerOffEvent(null));
    expect(popover.open).toBe(false);
    expect(seen).toEqual(["k:before:on", "k:after:on", "k:before:off", "k:after:off"]);
});

test("k:trigger:toggle flips it", async () => {
    const popover = await mount();

    popover.dispatchEvent(new KTriggerToggleEvent(null));
    expect(popover.open).toBe(true);
    popover.dispatchEvent(new KTriggerToggleEvent(null));
    expect(popover.open).toBe(false);
});

test("cancelling k:before:on keeps it closed", async () => {
    const popover = await mount();
    popover.addEventListener("k:before:on", (e) => e.preventDefault());

    popover.dispatchEvent(new KTriggerOnEvent(null));
    expect(popover.open).toBe(false);
});

test("a passive popover fires the request event for a trigger and stays closed", async () => {
    const popover = await mount("data-k-passive");
    const seen = listen(popover);

    popover.dispatchEvent(new KTriggerOnEvent(null));
    expect(popover.open).toBe(false);
    expect(seen).toEqual(["k:before:on"]);
});

test("a trigger that bubbles up from content inside it is not for it", async () => {
    const popover = await mount();
    const inside = popover.querySelector("button")!;

    inside.dispatchEvent(new KTriggerOnEvent(null, null, true));
    expect(popover.open).toBe(false);
});
