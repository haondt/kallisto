import { expect, test } from "bun:test";
import "../../src/components/frame/frame.ts";
import type { KFrame } from "../../src/components/frame/frame.ts";

test("sets no layout attributes by default", async () => {
    const el = document.createElement("k-frame") as KFrame;
    document.body.append(el);
    await el.updateComplete;

    for (const name of [
        "template",
        "flex",
        "grid",
        "justify",
        "align",
        "gap",
        "padding",
        "spacing",
        "border",
        "radius",
        "clickable",
    ])
        expect(el.hasAttribute(name)).toBe(false);
});

test("slots its children", async () => {
    const el = document.createElement("k-frame") as KFrame;
    el.innerHTML = "<span>One</span><span>Two</span>";
    document.body.append(el);
    await el.updateComplete;

    expect(el.shadowRoot!.querySelector("slot")!.assignedElements()).toHaveLength(2);
});
