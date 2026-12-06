import { expect, test } from "bun:test";
import "../../src/components/site-header/site-header.ts";
import type { KSiteHeader } from "../../src/components/site-header/site-header.ts";

async function make(brand = "") {
    const el = document.createElement("k-site-header") as KSiteHeader;
    el.brand = brand;
    document.body.append(el);
    await el.updateComplete;
    return el.shadowRoot!;
}

test("the brand slot is named, and there is no default slot", async () => {
    const root = await make();

    expect(root.querySelector(".brand slot[name=brand]")).not.toBeNull();
    expect(root.querySelector("slot:not([name])")).toBeNull();
});

test("the brand text is the brand slot's fallback", async () => {
    const root = await make("Kallisto");

    expect(root.querySelector("slot[name=brand] > .brand-text")?.textContent).toBe("Kallisto");
});

test("without brand text there is no brand styling to apply", async () => {
    expect((await make()).querySelector(".brand-text")).toBeNull();
});

test("the middle is a row frame from the start, with a middle slot", async () => {
    const middle = (await make()).querySelector("k-lite-frame.middle")!;

    expect(middle.getAttribute("flex")).toBe("row");
    expect(middle.getAttribute("justify")).toBe("start");
    expect(middle.querySelector("slot[name=middle]")).not.toBeNull();
});

test("the end is a row frame with an end slot", async () => {
    const end = (await make()).querySelector("k-lite-frame.end")!;

    expect(end.getAttribute("flex")).toBe("row");
    expect(end.querySelector("slot[name=end]")).not.toBeNull();
});

test("the padding is line spacing on mobile", async () => {
    const { styles } = await import("../../src/components/site-header/site-header.styles.ts");
    const css = styles.map((s) => ("cssText" in s ? s.cssText : "")).join("");

    expect(css).toMatch(/:host\(:state\(mobile\)\)\s*\{\s*padding: var\(--k-line-spacing\)/);
});
