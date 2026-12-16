import { afterEach, beforeEach, expect, test } from "bun:test";
import "../../src/components/device/device.ts";
import "../../src/components/page/page.ts";
import "../../src/components/sidebar/sidebar.ts";
import type { KDevice } from "../../src/components/device/device.ts";
import type { KPage } from "../../src/components/page/page.ts";
import type { KSidebar } from "../../src/components/sidebar/sidebar.ts";

const DESKTOP_VIEWPORT_WIDTH = 1400;

async function mount(markup: string) {
    document.body.innerHTML = markup;
    const page = document.querySelector("k-page") as KPage;
    const sidebar = document.querySelector("k-sidebar") as KSidebar;
    await Promise.all([page.updateComplete, sidebar.updateComplete]);
    return { device: document.querySelector("k-device") as KDevice | null, page, sidebar };
}

function hasDrawerButton(page: KPage) {
    return page.shadowRoot?.querySelector(".menu") != null;
}

function hasRailToggle(page: KPage) {
    return page.shadowRoot?.querySelector(".rail-toggle") != null;
}

const PAGE = `<k-page rail railtoggle><k-sidebar slot="sidebar"></k-sidebar></k-page>`;

beforeEach(() => {
    (window as unknown as { happyDOM: { setViewport(viewport: { width: number }): void } }).happyDOM.setViewport({
        width: DESKTOP_VIEWPORT_WIDTH,
    });
});

afterEach(() => {
    document.body.innerHTML = "";
});

test("renders a default slot", async () => {
    const { device } = await mount(`<k-device>${PAGE}</k-device>`);
    await device!.updateComplete;
    expect(device!.shadowRoot?.querySelector("slot:not([name])")).not.toBeNull();
});

test("with no value, the components inside follow the viewport", async () => {
    const { page } = await mount(`<k-device>${PAGE}</k-device>`);
    expect(hasDrawerButton(page)).toBe(false);
    expect(hasRailToggle(page)).toBe(true);
});

test("value makes the components inside act as that device", async () => {
    const { page } = await mount(`<k-device value="mobile">${PAGE}</k-device>`);
    expect(hasDrawerButton(page)).toBe(true);
    expect(hasRailToggle(page)).toBe(false);
});

test("changing value updates the components inside", async () => {
    const { device, page, sidebar } = await mount(`<k-device value="mobile">${PAGE}</k-device>`);
    device!.value = "desktop";
    await Promise.all([page.updateComplete, sidebar.updateComplete]);
    expect(hasDrawerButton(page)).toBe(false);
    expect(hasRailToggle(page)).toBe(true);
    await device!.updateComplete;
    expect(device!.getAttribute("value")).toBe("desktop");
});

test("auto follows the viewport inside another k-device", async () => {
    const { page } = await mount(`<k-device value="mobile"><k-device value="auto">${PAGE}</k-device></k-device>`);
    expect(hasDrawerButton(page)).toBe(false);
});

test("device on a page makes it act as that device", async () => {
    const { page } = await mount(
        `<k-page device="mobile" rail railtoggle><k-sidebar slot="sidebar"></k-sidebar></k-page>`,
    );
    expect(hasDrawerButton(page)).toBe(true);
    expect(hasRailToggle(page)).toBe(false);
});

test("device:inherited on a page reaches its sidebar", async () => {
    const { page } = await mount(
        `<k-page device:inherited="mobile" rail railtoggle><k-sidebar slot="sidebar"></k-sidebar></k-page>`,
    );
    expect(hasDrawerButton(page)).toBe(true);
    expect(hasRailToggle(page)).toBe(false);
});

test("a k-device keeps its device when an htmx morph removes an attribute it never had", async () => {
    const { device, page } = await mount(`<k-device value="mobile">${PAGE}</k-device>`);
    await device!.updateComplete;
    expect(device!.hasAttribute("device:inherited")).toBe(false);

    device!.removeAttribute("device:inherited");
    await page.updateComplete;
    expect(device!.value).toBe("mobile");
    expect(hasDrawerButton(page)).toBe(true);
});

test("an empty value is the same as omitting it", async () => {
    const { device } = await mount(`<k-device value="mobile"><k-page><k-sidebar></k-sidebar></k-page></k-device>`);

    device!.setAttribute("value", "");

    expect(device!.value).toBeNull();
});
