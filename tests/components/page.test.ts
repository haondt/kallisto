import { beforeEach, expect, test } from "bun:test";
import "../../src/components/page/page.ts";
import type { KDialog } from "../../src/components/dialog/dialog.ts";
import type { KPage } from "../../src/components/page/page.ts";
import { KPageCloseSidebarEvent } from "../../src/core/events/page.ts";

beforeEach(() => {
    (window as unknown as { happyDOM: { setViewport(viewport: { width: number }): void } }).happyDOM.setViewport({
        width: 1400,
    });
});

test("exposes header, sidebar and body slots", async () => {
    const el = document.createElement("k-page") as KPage;
    document.body.append(el);
    await el.updateComplete;

    const root = el.shadowRoot!;
    expect(root.querySelector('slot[name="header"]')).not.toBeNull();
    expect(root.querySelector('slot[name="sidebar"]')).not.toBeNull();
    expect(root.querySelector("main > slot:not([name])")).not.toBeNull();
});

test("the sidebar column is hidden until a sidebar is slotted", async () => {
    document.body.innerHTML = "<k-page></k-page>";
    const page = document.querySelector("k-page") as KPage;
    await page.updateComplete;
    expect(page.shadowRoot!.querySelector<HTMLElement>(".sidebar")!.hidden).toBe(true);

    page.insertAdjacentHTML("beforeend", '<div slot="sidebar"></div>');
    await page.updateComplete;
    expect(page.shadowRoot!.querySelector<HTMLElement>(".sidebar")!.hidden).toBe(false);
});

test("the rail toggle needs railtoggle, and toggles rail", async () => {
    document.body.innerHTML = '<k-page railtoggle><div slot="sidebar"></div></k-page>';
    const page = document.querySelector("k-page") as KPage;
    await page.updateComplete;
    const toggle = page.shadowRoot!.querySelector<HTMLElement>(".rail-toggle")!;
    toggle.click();
    expect(page.rail).toBe(true);
    await page.updateComplete;
    page.shadowRoot!.querySelector<HTMLElement>(".rail-toggle")!.click();
    expect(page.rail).toBe(false);

    page.railtoggle = false;
    await page.updateComplete;
    expect(page.shadowRoot!.querySelector(".rail-toggle")).toBeNull();
});

test("a page handles its sidebar events itself, so an outer page doesn't follow a nested one", async () => {
    document.body.innerHTML =
        '<k-page><div slot="sidebar"></div><k-page railtoggle><div slot="sidebar"></div></k-page></k-page>';
    const [outer, inner] = [...document.querySelectorAll<KPage>("k-page")] as [KPage, KPage];
    await Promise.all([outer.updateComplete, inner.updateComplete]);
    inner.shadowRoot!.querySelector<HTMLElement>(".rail-toggle")!.click();
    expect(inner.rail).toBe(true);
    expect(outer.rail).toBe(false);

    let reachedOuter = false;
    outer.addEventListener(KPageCloseSidebarEvent.type, () => (reachedOuter = true));
    inner.dispatchEvent(new KPageCloseSidebarEvent(inner));
    expect(reachedOuter).toBe(false);
});

test("nofade reaches the sidebar and aside scrollers", async () => {
    document.body.innerHTML = '<k-page nofade><div slot="sidebar"></div><div slot="aside"></div></k-page>';
    const page = document.querySelector("k-page") as KPage;
    await page.updateComplete;
    for (const scroller of page.shadowRoot!.querySelectorAll("k-content"))
        expect(scroller.hasAttribute("nofade")).toBe(true);
});

async function mountMobile() {
    document.body.innerHTML = '<k-page device="mobile"><div slot="sidebar"></div></k-page>';
    const page = document.querySelector("k-page") as KPage;
    await page.updateComplete;
    await page.updateComplete;
    const drawer = page.shadowRoot!.querySelector("k-dialog.sidebar") as KDialog;
    await drawer.updateComplete;
    return { page, drawer, dialog: drawer.shadowRoot!.querySelector("dialog")! };
}

test("on mobile, the sidebar is a dismissible dialog, shown while sidebaropen is set", async () => {
    const { page, drawer, dialog } = await mountMobile();
    expect(drawer.dismissible).toBe(true);
    expect(drawer.passive).toBe(true);
    expect(dialog.open).toBe(false);

    page.sidebaropen = true;
    await page.updateComplete;
    await drawer.updateComplete;
    expect(drawer.open).toBe(true);
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute("aria-label")).toBe("Menu");

    page.sidebaropen = false;
    await page.updateComplete;
    await drawer.updateComplete;
    expect(dialog.open).toBe(false);
});

test("a request to close the drawer clears sidebaropen, and the page stops it", async () => {
    const { page, drawer, dialog } = await mountMobile();
    page.sidebaropen = true;
    await page.updateComplete;
    await drawer.updateComplete;

    let reachedOuter = false;
    document.body.addEventListener("k:before:off", () => (reachedOuter = true));
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    expect(page.sidebaropen).toBe(false);
    expect(reachedOuter).toBe(false);
});

test("a close the browser makes clears sidebaropen too", async () => {
    const { page, drawer, dialog } = await mountMobile();
    page.sidebaropen = true;
    await page.updateComplete;
    await drawer.updateComplete;

    dialog.close();
    expect(page.sidebaropen).toBe(false);
});

test("on desktop the sidebar is an ordinary column, not a dialog", async () => {
    document.body.innerHTML = '<k-page device="desktop"><div slot="sidebar"></div></k-page>';
    const page = document.querySelector("k-page") as KPage;
    await page.updateComplete;
    await page.updateComplete;
    expect(page.shadowRoot!.querySelector("k-dialog")).toBeNull();
    expect(page.shadowRoot!.querySelector("div.sidebar")).not.toBeNull();
    page.sidebaropen = true;
    await page.updateComplete;
    expect(page.sidebaropen).toBe(false);
});
