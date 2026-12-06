import { expect, test } from "bun:test";
import "../../src/components/menu-hr/menu-hr.ts";
import { styles } from "../../src/components/menu-hr/menu-hr.styles.ts";
import type { KMenuHr } from "../../src/components/menu-hr/menu-hr.ts";

test("it is a k-hr as its hr part", async () => {
    const el = document.createElement("k-menu-hr") as KMenuHr;
    document.body.append(el);
    await el.updateComplete;

    const hr = el.shadowRoot!.querySelector("k-hr")!;
    expect(hr.getAttribute("part")).toBe("hr");
    expect(hr.hasAttribute("spacing")).toBe(false);
});

test("it is inset by the line spacing on the left and right", () => {
    const css = styles.map((s) => ("cssText" in s ? s.cssText : "")).join("");
    expect(css).toContain("padding-inline: var(--k-line-spacing)");
});
