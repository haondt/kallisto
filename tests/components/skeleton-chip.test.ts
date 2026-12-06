import { expect, test } from "bun:test";
import "../../src/components/skeleton-chip/skeleton-chip.ts";
import type { KSkeletonChip } from "../../src/components/skeleton-chip/skeleton-chip.ts";

async function make(attrs: Record<string, string> = {}) {
    const el = document.createElement("k-skeleton-chip") as KSkeletonChip;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.body.append(el);
    await el.updateComplete;
    return el;
}

function chip(el: KSkeletonChip) {
    return el.shadowRoot!.querySelector("k-chip")!;
}

test("shows a placeholder of the given width in a fill chip", async () => {
    const el = await make({ width: "80px" });

    expect((el.shadowRoot!.querySelector(".skeleton") as HTMLElement).style.width).toBe("80px");
    expect(chip(el).getAttribute("variant")).toBe("fill");
});

test("variant and color pass through to the chip", async () => {
    const el = await make({ variant: "outline", color: "primary" });

    expect(chip(el).getAttribute("variant")).toBe("outline");
    expect(chip(el).getAttribute("color")).toBe("primary");
});

test("labelwidth gives the chip a blank label of that width", async () => {
    const el = await make({ labelwidth: "30px" });

    expect(chip(el).hasAttribute("label")).toBe(true);
    expect(chip(el).getAttribute("style")).toContain("--_skeleton-label-width: 30px");
});

test("without labelwidth the chip has no label", async () => {
    expect(chip(await make()).hasAttribute("label")).toBe(false);
});
