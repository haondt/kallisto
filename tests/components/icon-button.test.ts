import { beforeEach, expect, test } from "bun:test";
import "../../src/components/icon-button/icon-button.ts";
import type { KIconButton } from "../../src/components/icon-button/icon-button.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(attributes = "") {
    document.body.innerHTML = `<k-icon-button icon="bold" toggleable ${attributes}></k-icon-button>`;
    const el = document.querySelector("k-icon-button") as KIconButton;
    await el.updateComplete;
    const button = el.shadowRoot!.querySelector("k-button")!;
    await button.updateComplete;
    const seen: string[] = [];
    el.addEventListener("k:before:toggle", (e) => seen.push(`before:${e.detail.state}`));
    el.addEventListener("k:after:toggle", (e) => seen.push(`after:${e.detail.state}`));
    return { el, seen, inner: button.shadowRoot!.querySelector("button")! };
}

test("a click toggles the icon button and fires each toggle event once", async () => {
    const { el, seen, inner } = await mount();

    inner.click();

    expect(seen).toEqual(["before:on", "after:on"]);
    expect(el.toggled).toBe(true);
});

test("a passive icon button fires the request event and stays as it is", async () => {
    const { el, seen, inner } = await mount("data-k-passive");

    inner.click();

    expect(seen).toEqual(["before:on"]);
    expect(el.toggled).toBe(false);
});
