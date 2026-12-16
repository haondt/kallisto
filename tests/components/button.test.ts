import { expect, spyOn, test } from "bun:test";
import "../../src/components/button/button.ts";
import type { KButton } from "../../src/components/button/button.ts";

test("renders slotted content and reflects variant", async () => {
    const el = document.createElement("k-button") as KButton;
    el.variant = "outline";
    el.textContent = "Save";
    document.body.append(el);
    await el.updateComplete;

    expect(el.getAttribute("variant")).toBe("outline");
    expect(el.shadowRoot?.querySelector("button")).not.toBeNull();
});

test("an empty variant and color are the same as omitting them", async () => {
    const el = document.createElement("k-button") as KButton;
    el.setAttribute("variant", "");
    el.setAttribute("color", "");
    document.body.append(el);
    await el.updateComplete;

    expect(el.variant).toBe("fill");
    expect(el.color).toBe("text");
});

test("disabled disables the inner button", async () => {
    const el = document.createElement("k-button") as KButton;
    el.disabled = true;
    document.body.append(el);
    await el.updateComplete;

    expect(el.shadowRoot?.querySelector("button")?.disabled).toBe(true);
});

test("loadingsource follows events that don't bubble", async () => {
    const source = document.createElement("div");
    source.id = "loading-source";
    const el = document.createElement("k-button") as KButton;
    el.setAttribute("loadingsource", "#loading-source");
    el.setAttribute("showloading", "work:started");
    el.setAttribute("hideloading", "work:done");
    el.setAttribute("loadingdelay", "0");
    document.body.append(source, el);
    await el.updateComplete;

    source.dispatchEvent(new Event("work:started"));
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(el.loading).toBe(true);

    source.dispatchEvent(new Event("work:done"));
    expect(el.loading).toBe(false);
});

test("an empty loadingsource is an invalid selector: it warns once and no event counts", async () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    const el = document.createElement("k-button") as KButton;
    el.setAttribute("loadingsource", "");
    el.setAttribute("showloading", "work:started");
    el.setAttribute("loadingdelay", "0");
    document.body.append(el);
    await el.updateComplete;

    document.body.dispatchEvent(new Event("work:started"));
    document.body.dispatchEvent(new Event("work:started"));
    await new Promise((resolve) => setTimeout(resolve, 5));

    expect(el.loading).toBe(false);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
});

test("an empty loadingdelay is an invalid timespan: it warns once and the token is used", async () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    const el = document.createElement("k-button") as KButton;
    el.setAttribute("loadingdelay", "");
    el.setAttribute("showloading", "work:started");
    document.body.append(el);
    await el.updateComplete;

    el.dispatchEvent(new Event("work:started"));
    el.dispatchEvent(new Event("work:started"));

    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
});

test("aria-label on the host names the inner button", async () => {
    const el = document.createElement("k-button") as KButton;
    el.setAttribute("aria-label", "Close");
    document.body.append(el);
    await el.updateComplete;
    const inner = el.shadowRoot?.querySelector("button");
    expect(inner?.getAttribute("aria-label")).toBe("Close");

    el.removeAttribute("aria-label");
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(inner?.hasAttribute("aria-label")).toBe(false);
});

async function mountToggleable(attributes = "") {
    document.body.innerHTML = `<k-button toggleable ${attributes}>Bold</k-button>`;
    const el = document.querySelector("k-button") as KButton;
    await el.updateComplete;
    const seen: string[] = [];
    el.addEventListener("k:before:toggle", (e) => seen.push(`before:${e.detail.state}`));
    el.addEventListener("k:after:toggle", (e) => seen.push(`after:${e.detail.state}`));
    return { el, seen, inner: el.shadowRoot!.querySelector("button")! };
}

test("a click fires the toggle events around toggling a toggleable button", async () => {
    const { el, seen, inner } = await mountToggleable();

    inner.click();
    inner.click();

    expect(seen).toEqual(["before:on", "after:on", "before:off", "after:off"]);
    expect(el.toggled).toBe(false);
});

test("a passive toggleable button fires the request event and stays as it is", async () => {
    const { el, seen, inner } = await mountToggleable("data-k-passive");

    inner.click();

    expect(seen).toEqual(["before:on"]);
    expect(el.toggled).toBe(false);
});

test("a passive button doesn't turn loading on", async () => {
    document.body.innerHTML = `<k-button data-k-passive showloading="work:started" loadingdelay="0">Save</k-button>`;
    const el = document.querySelector("k-button") as KButton;
    await el.updateComplete;

    el.dispatchEvent(new Event("work:started"));
    await new Promise((resolve) => setTimeout(resolve, 5));

    expect(el.loading).toBe(false);
});

test("loading shows a spinner", async () => {
    document.body.innerHTML = `<k-button loading>Save</k-button>`;
    const el = document.querySelector("k-button") as KButton;
    await el.updateComplete;

    expect(el.shadowRoot?.querySelector("k-spinner")).not.toBeNull();
});
