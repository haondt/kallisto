import { expect, test } from "bun:test";
import "../../src/components/buttons/buttons.ts";
import type { KButtons } from "../../src/components/buttons/buttons.ts";
import { FRAME_SPEC } from "../../src/components/frame/frame.spec.ts";

async function make(attrs: Record<string, string> = {}) {
    const el = document.createElement("k-buttons") as KButtons;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.innerHTML = "<span>one</span><span>two</span>";
    document.body.append(el);
    await el.updateComplete;
    return el;
}

function frame(el: KButtons) {
    return el.shadowRoot!.querySelector("k-lite-frame")!;
}

test("renders a k-frame with the button-container template", async () => {
    const el = await make();

    expect(frame(el).getAttribute("template")).toBe("button-container");
    expect(frame(el).querySelector("slot")).not.toBeNull();
});

test("defaults to justify end and wrapping, and reflects them", async () => {
    const el = await make();

    expect(el.getAttribute("justify")).toBe("end");
    expect(el.getAttribute("wrap")).toBe("wrap");
    expect(frame(el).getAttribute("justify")).toBe("end");
    expect(frame(el).getAttribute("flex")).toBe("row-wrap");
});

test("justify is passed to the frame, for every value the frame has", async () => {
    for (const value of FRAME_SPEC.attributes.justify.values) {
        const el = await make({ justify: value });

        expect(frame(el).getAttribute("justify")).toBe(value);
    }
});

test("wrap=nowrap is flex=row on the frame, and wrap is flex=row-wrap", async () => {
    const el = await make({ wrap: "nowrap" });

    expect(frame(el).getAttribute("flex")).toBe("row");
    el.wrap = "wrap";
    await el.updateComplete;
    expect(frame(el).getAttribute("flex")).toBe("row-wrap");
});

test("takes no other frame attributes", async () => {
    const el = await make();

    expect("gap" in el).toBe(false);
    expect("align" in el).toBe(false);
    expect("padding" in el).toBe(false);
});
