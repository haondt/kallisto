import { beforeEach, expect, test } from "bun:test";
import "../../src/components/content/content.ts";
import type { KContent } from "../../src/components/content/content.ts";
import { FADING_ATTRIBUTE } from "../../src/core/scroll/edge-fade.ts";

function nextFrame() {
    return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

beforeEach(() => {
    document.body.innerHTML = "";
});

function metrics(
    el: HTMLElement,
    { top, client, total, scrollbar = 0 }: { top: number; client: number; total: number; scrollbar?: number },
) {
    Object.defineProperty(el, "scrollTop", { value: top, configurable: true });
    Object.defineProperty(el, "clientHeight", { value: client, configurable: true });
    Object.defineProperty(el, "scrollHeight", { value: total, configurable: true });
    Object.defineProperty(el, "clientWidth", { value: 100, configurable: true });
    Object.defineProperty(el, "offsetWidth", { value: 100 + scrollbar, configurable: true });
}

async function make(fade: boolean) {
    const el = document.createElement("k-content") as KContent;
    el.nofade = !fade;
    document.body.append(el);
    await el.updateComplete;
    return el;
}

function flags(el: HTMLElement) {
    return [
        el.style.getPropertyValue("--_fade-start"),
        el.style.getPropertyValue("--_fade-end"),
        el.hasAttribute(FADING_ATTRIBUTE),
    ];
}

test("nofade sets nothing", async () => {
    const el = await make(false);
    metrics(el, { top: 0, client: 100, total: 300 });
    el.dispatchEvent(new Event("scroll"));
    await nextFrame();

    expect(flags(el)).toEqual(["", "", false]);
});

test("with fade, only the end fades at the top of the scroll", async () => {
    const el = await make(true);
    metrics(el, { top: 0, client: 100, total: 300 });
    el.dispatchEvent(new Event("scroll"));
    await nextFrame();

    expect(flags(el)).toEqual(["0", "1", true]);
});

test("in the middle both edges fade, and at the bottom only the start", async () => {
    const el = await make(true);
    metrics(el, { top: 100, client: 100, total: 300 });
    el.dispatchEvent(new Event("scroll"));
    await nextFrame();
    expect(flags(el)).toEqual(["1", "1", true]);

    metrics(el, { top: 200, client: 100, total: 300 });
    el.dispatchEvent(new Event("scroll"));
    await nextFrame();
    expect(flags(el)).toEqual(["1", "0", true]);
});

test("content that fits fades nowhere", async () => {
    const el = await make(true);
    metrics(el, { top: 0, client: 100, total: 100 });
    el.dispatchEvent(new Event("scroll"));
    await nextFrame();

    expect(flags(el)).toEqual(["0", "0", false]);
});

test("turning on nofade clears what it set", async () => {
    const el = await make(true);
    metrics(el, { top: 0, client: 100, total: 300 });
    el.dispatchEvent(new Event("scroll"));
    await nextFrame();
    el.nofade = true;
    await el.updateComplete;

    expect(flags(el)).toEqual(["", "", false]);
});

function prop(el: HTMLElement, name: string) {
    return el.style.getPropertyValue(name);
}

test("a classic scrollbar's width is kept opaque, on the right", async () => {
    const el = await make(true);
    metrics(el, { top: 0, client: 100, total: 300, scrollbar: 15 });
    el.dispatchEvent(new Event("scroll"));
    await nextFrame();

    expect([prop(el, "--_fade-scrollbar-x"), prop(el, "--_fade-scrollbar-side")]).toEqual(["15px", "right"]);
});

test("in right-to-left text the scrollbar strip is on the left", async () => {
    const el = await make(true);
    el.style.direction = "rtl";
    metrics(el, { top: 0, client: 100, total: 300, scrollbar: 15 });
    el.dispatchEvent(new Event("scroll"));
    await nextFrame();

    expect(prop(el, "--_fade-scrollbar-side")).toBe("left");
});

test("a scrollbar with no width, overlaying the content, gets the overlay size while it scrolls", async () => {
    const el = await make(true);
    metrics(el, { top: 0, client: 100, total: 300 });
    el.dispatchEvent(new Event("scroll"));
    await nextFrame();
    expect(prop(el, "--_fade-scrollbar-x")).toBe("var(--k-fade-overlay-scrollbar-width)");

    metrics(el, { top: 0, client: 100, total: 100 });
    el.dispatchEvent(new Event("scroll"));
    await nextFrame();
    expect(prop(el, "--_fade-scrollbar-x")).toBe("0px");
});
