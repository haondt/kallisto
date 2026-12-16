import { beforeEach, expect, test } from "bun:test";
import "../../src/components/tooltip/tooltip.ts";
import type { KTooltip } from "../../src/components/tooltip/tooltip.ts";
import { KTriggerOffEvent, KTriggerOnEvent, KTriggerToggleEvent } from "../../src/core/events/common.ts";

// happy-dom has no popover API.
HTMLElement.prototype.showPopover ??= () => {};
HTMLElement.prototype.hidePopover ??= () => {};

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(html: string) {
    document.body.innerHTML = html;
    const tooltip = document.querySelector("k-tooltip") as KTooltip;
    await tooltip.updateComplete;
    return tooltip;
}

test("the element in the anchor slot opens the tooltip on hover", async () => {
    const tooltip = await mount(`<k-tooltip instant text="Hi"><i slot="anchor">?</i></k-tooltip>`);
    tooltip.querySelector("i")!.dispatchEvent(new MouseEvent("mouseenter"));
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(tooltip.open).toBe(true);
});

test("an anchor selector picks the element the tooltip watches", async () => {
    const tooltip = await mount(`<i id="target">?</i><k-tooltip instant text="Hi" anchor="#target"></k-tooltip>`);
    document.querySelector("#target")!.dispatchEvent(new MouseEvent("mouseenter"));
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(tooltip.open).toBe(true);
});

test("a tooltip with no anchor doesn't watch its parent", async () => {
    const tooltip = await mount(`<div id="parent"><k-tooltip instant text="Hi"></k-tooltip></div>`);
    document.querySelector("#parent")!.dispatchEvent(new MouseEvent("mouseenter"));
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(tooltip.open).toBe(false);
});

test("hovering and leaving the anchor fires the on and off events around showing and hiding", async () => {
    const tooltip = await mount(`<k-tooltip instant text="Hi"><i slot="anchor">?</i></k-tooltip>`);
    const anchor = tooltip.querySelector("i")!;
    const seen: string[] = [];
    for (const type of ["k:before:on", "k:after:on", "k:before:off", "k:after:off"])
        tooltip.addEventListener(type, () => seen.push(type));

    anchor.dispatchEvent(new MouseEvent("mouseenter"));
    await new Promise((resolve) => setTimeout(resolve, 5));
    anchor.dispatchEvent(new MouseEvent("mouseleave"));

    expect(seen).toEqual(["k:before:on", "k:after:on", "k:before:off", "k:after:off"]);
    expect(tooltip.open).toBe(false);
});

test("a passive tooltip fires the request event and stays hidden", async () => {
    const tooltip = await mount(`<k-tooltip data-k-passive instant text="Hi"><i slot="anchor">?</i></k-tooltip>`);
    const seen: string[] = [];
    for (const type of ["k:before:on", "k:after:on"]) tooltip.addEventListener(type, () => seen.push(type));

    tooltip.querySelector("i")!.dispatchEvent(new MouseEvent("mouseenter"));
    await new Promise((resolve) => setTimeout(resolve, 5));

    expect(seen).toEqual(["k:before:on"]);
    expect(tooltip.open).toBe(false);
});

test("focusing the anchor opens the tooltip after the delay and blurring closes it", async () => {
    const tooltip = await mount(`<k-tooltip instant text="Hi"><button slot="anchor">?</button></k-tooltip>`);
    const anchor = tooltip.querySelector("button")!;

    anchor.dispatchEvent(new FocusEvent("focusin", { bubbles: true, composed: true }));
    expect(tooltip.open).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(tooltip.open).toBe(true);

    anchor.dispatchEvent(new FocusEvent("focusout", { bubbles: true, composed: true }));
    expect(tooltip.open).toBe(false);
});

test("a press outside the tooltip and its anchor cancels the pending delay", async () => {
    const tooltip = await mount(`<k-tooltip text="Hi"><i slot="anchor">?</i></k-tooltip><p>Elsewhere</p>`);
    tooltip.style.setProperty("--_tooltip-delay", "20ms");
    tooltip.querySelector("i")!.dispatchEvent(new MouseEvent("mouseenter"));
    await tooltip.updateComplete;

    document.querySelector("p")!.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));
    await new Promise((resolve) => setTimeout(resolve, 40));

    expect(tooltip.open).toBe(false);
});

test("a press outside the tooltip and its anchor closes it, and a press on the anchor doesn't", async () => {
    const tooltip = await mount(`<k-tooltip instant text="Hi"><i slot="anchor">?</i></k-tooltip><p>Elsewhere</p>`);
    const anchor = tooltip.querySelector("i")!;
    anchor.dispatchEvent(new MouseEvent("mouseenter"));
    await new Promise((resolve) => setTimeout(resolve, 5));
    await tooltip.updateComplete;

    anchor.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));
    expect(tooltip.open).toBe(true);

    document.querySelector("p")!.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));
    expect(tooltip.open).toBe(false);
});

test("text shows when the only slotted nodes besides the anchor are whitespace", async () => {
    const tooltip = await mount(`<k-tooltip text="Plain">
        <i slot="anchor">?</i>
    </k-tooltip>`);
    const frame = tooltip.shadowRoot!.querySelector("k-lite-frame")!;
    expect(frame.textContent).toContain("Plain");
});

test("slotted content replaces text", async () => {
    const tooltip = await mount(`<k-tooltip text="Plain"><i slot="anchor">?</i>Rich</k-tooltip>`);
    const frame = tooltip.shadowRoot!.querySelector("k-lite-frame")!;
    expect(frame.textContent).not.toContain("Plain");
});

test("k:trigger:on shows it with no delay, k:trigger:off hides it and k:trigger:toggle flips it", async () => {
    const tooltip = await mount(`<k-tooltip text="Hi"><i slot="anchor">?</i></k-tooltip>`);
    const seen: string[] = [];
    for (const type of ["k:before:on", "k:after:on", "k:before:off", "k:after:off"])
        tooltip.addEventListener(type, () => seen.push(type));

    tooltip.dispatchEvent(new KTriggerOnEvent(null));
    expect(tooltip.open).toBe(true);
    tooltip.dispatchEvent(new KTriggerOffEvent(null));
    expect(tooltip.open).toBe(false);
    tooltip.dispatchEvent(new KTriggerToggleEvent(null));
    expect(tooltip.open).toBe(true);
    expect(seen).toEqual(["k:before:on", "k:after:on", "k:before:off", "k:after:off", "k:before:on", "k:after:on"]);
});

test("a passive tooltip fires the request event for a trigger and stays hidden", async () => {
    const tooltip = await mount(`<k-tooltip data-k-passive text="Hi"><i slot="anchor">?</i></k-tooltip>`);
    const seen: string[] = [];
    for (const type of ["k:before:on", "k:after:on"]) tooltip.addEventListener(type, () => seen.push(type));

    tooltip.dispatchEvent(new KTriggerOnEvent(null));
    expect(seen).toEqual(["k:before:on"]);
    expect(tooltip.open).toBe(false);
});

test("a k:trigger:off cancels a pending delay", async () => {
    const tooltip = await mount(`<k-tooltip text="Hi"><i slot="anchor">?</i></k-tooltip>`);
    tooltip.style.setProperty("--_tooltip-delay", "20ms");
    tooltip.querySelector("i")!.dispatchEvent(new MouseEvent("mouseenter"));
    await tooltip.updateComplete;

    tooltip.dispatchEvent(new KTriggerOffEvent(tooltip));
    await new Promise((resolve) => setTimeout(resolve, 40));

    expect(tooltip.open).toBe(false);
});

test("an empty placement and align are the same as omitting them", async () => {
    const tooltip = await mount(`<k-tooltip placement="" align="" text="Hi"></k-tooltip>`);

    expect(tooltip.placement).toBe("top");
    expect(tooltip.align).toBe("center");
});
