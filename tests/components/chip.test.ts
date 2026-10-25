import { expect, test } from "bun:test";
import "../../src/components/chip/chip.ts";
import type { KChip } from "../../src/components/chip/chip.ts";

async function make(attrs: Record<string, string> = {}, parent: Element = document.body) {
    const el = document.createElement("k-chip") as KChip;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.textContent = "tag";
    parent.append(el);
    await el.updateComplete;
    return el;
}

test("reflects default variant and color", async () => {
    const el = await make();

    expect(el.getAttribute("variant")).toBe("default");
    expect(el.getAttribute("color")).toBe("text");
});

test("renders a label segment only when labelled", async () => {
    const plain = await make();
    const labelled = await make({ label: "status" });

    expect(plain.shadowRoot!.querySelector(".label")).toBeNull();
    expect(labelled.shadowRoot!.querySelector(".label")?.textContent).toBe("status");
});

test("skeleton replaces the text and defaults to fill", async () => {
    const el = await make({ skeleton: "40" });

    expect(el.shadowRoot!.querySelector("slot")).toBeNull();
    expect((el.shadowRoot!.querySelector(".skeleton") as HTMLElement).style.width).toBe("40px");
    expect(el.variant).toBe("fill");
});

test("skeleton keeps an explicit variant", async () => {
    const el = await make({ skeleton: "40", variant: "outline" });

    expect(el.variant).toBe("outline");
});

test("delete button fires k:delete and removes the chip", async () => {
    const el = await make({ deletable: "" });
    let fired = null as HTMLElement | null;
    document.body.addEventListener("k:delete", (e) => (fired = e.detail.item), { once: true });

    (el.shadowRoot!.querySelector(".delete") as HTMLButtonElement).click();
    expect(fired).toBe(el);
    expect(el.isConnected).toBe(false);
});

test("cancelling k:delete keeps the chip", async () => {
    const el = await make({ deletable: "" });
    el.addEventListener("k:delete", (e) => e.preventDefault(), { once: true });

    (el.shadowRoot!.querySelector(".delete") as HTMLButtonElement).click();
    expect(el.isConnected).toBe(true);
});

test("no delete button unless deletable", async () => {
    const el = await make();

    expect(el.shadowRoot!.querySelector(".delete")).toBeNull();
});

test("belongs to the enclosing form", async () => {
    const form = document.createElement("form");
    document.body.append(form);
    const el = await make({ name: "tags", value: "urgent" }, form);

    expect(el.form).toBe(form);
});
