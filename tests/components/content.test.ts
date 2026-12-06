import { expect, test } from "bun:test";
import "../../src/components/content/content.ts";
import type { KContent } from "../../src/components/content/content.ts";

async function make(attrs: Record<string, string> = {}) {
    const el = document.createElement("k-content") as KContent;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.textContent = "body";
    document.body.append(el);
    await el.updateComplete;
    return el;
}

test("reflects default layout and max-width", async () => {
    const el = await make();

    expect(el.getAttribute("layout")).toBe("top");
    expect(el.getAttribute("maxwidth")).toBe("m");
});

test("slots its content inside a container part", async () => {
    const el = await make({ layout: "center", maxwidth: "full" });

    expect(el.shadowRoot?.querySelector('[part="container"] slot')).not.toBeNull();
    expect(el.layout).toBe("center");
    expect(el.maxWidth).toBe("full");
});
