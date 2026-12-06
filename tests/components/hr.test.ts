import { expect, test } from "bun:test";
import "../../src/components/hr/hr.ts";
import type { KHr } from "../../src/components/hr/hr.ts";

test("is a separator", () => {
    const el = document.createElement("k-hr");
    document.body.append(el);

    expect(el.getAttribute("role")).toBe("separator");
});

test("keeps an explicit role", () => {
    const el = document.createElement("k-hr");
    el.setAttribute("role", "presentation");
    document.body.append(el);

    expect(el.getAttribute("role")).toBe("presentation");
});

test("spacing is omitted by default and reflected when set", async () => {
    const el = document.createElement("k-hr") as KHr;
    document.body.append(el);
    expect(el.hasAttribute("spacing")).toBe(false);

    el.spacing = "card";
    await el.updateComplete;
    expect(el.getAttribute("spacing")).toBe("card");
});

test("shows one line, or a label between two lines", async () => {
    const plain = document.createElement("k-hr") as KHr;
    const labeled = document.createElement("k-hr") as KHr;
    labeled.textContent = "My label";
    document.body.append(plain, labeled);
    await plain.updateComplete;
    await labeled.updateComplete;
    function visible(el: KHr) {
        return [...el.shadowRoot!.querySelectorAll(".line, .label")].filter((n) => !n.hasAttribute("hidden")).length;
    }

    expect(visible(plain)).toBe(1);
    expect(visible(labeled)).toBe(3);
});

test("a label added later shows", async () => {
    const el = document.createElement("k-hr") as KHr;
    document.body.append(el);
    await el.updateComplete;
    el.textContent = "Later";
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;

    expect(el.shadowRoot!.querySelector(".label")!.hasAttribute("hidden")).toBe(false);
});
