import { beforeEach, expect, test } from "bun:test";
import "../../src/components/spinner/spinner.ts";
import type { KSpinner } from "../../src/components/spinner/spinner.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(markup = "<k-spinner></k-spinner>") {
    document.body.innerHTML = markup;
    const spinner = document.querySelector("k-spinner") as KSpinner;
    await spinner.updateComplete;
    return spinner;
}

test("reflects default size", async () => {
    const spinner = await mount();

    expect(spinner.getAttribute("size")).toBe("m");
    expect(spinner.hasAttribute("color")).toBe(false);
});

test("is announced as loading", async () => {
    const spinner = await mount();
    const indicator = spinner.shadowRoot!.querySelector("[part=spinner]")!;

    expect(indicator.getAttribute("role")).toBe("status");
    expect(indicator.getAttribute("aria-label")).toBe("Loading");
});

test("size and color are set by attributes", async () => {
    const spinner = await mount(`<k-spinner size="xl" color="primary"></k-spinner>`);

    expect(spinner.size).toBe("xl");
    expect(spinner.color).toBe("primary");
});

test("size is passed to the icon", async () => {
    const spinner = await mount(`<k-spinner size="l"></k-spinner>`);

    expect(spinner.shadowRoot!.querySelector("k-icon")?.getAttribute("size")).toBe("l");
});
