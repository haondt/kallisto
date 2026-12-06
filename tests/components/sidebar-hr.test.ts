import { expect, test } from "bun:test";
import "../../src/components/sidebar-hr/sidebar-hr.ts";
import type { KSidebarHr } from "../../src/components/sidebar-hr/sidebar-hr.ts";

test("it is a k-hr with no spacing of its own", async () => {
    const el = document.createElement("k-sidebar-hr") as KSidebarHr;
    document.body.append(el);
    await el.updateComplete;

    const hr = el.shadowRoot!.querySelector("k-hr")!;
    expect(hr.hasAttribute("spacing")).toBe(false);
});
