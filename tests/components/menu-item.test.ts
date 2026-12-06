import { expect, test } from "bun:test";
import "../../src/components/menu-item/menu-item.ts";
import { styles } from "../../src/components/menu-item/menu-item.styles.ts";
import type { KMenuItem } from "../../src/components/menu-item/menu-item.ts";

async function mount() {
    const el = document.createElement("k-menu-item") as KMenuItem;
    document.body.append(el);
    await el.updateComplete;
    return el;
}

test("it is a menu item that can be focused by script", async () => {
    const el = await mount();

    expect(el.getAttribute("role")).toBe("menuitem");
    expect(el.tabIndex).toBe(-1);
});

test("Enter and Space click it", async () => {
    const el = await mount();
    let clicks = 0;
    el.addEventListener("click", () => clicks++);

    el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    el.dispatchEvent(new KeyboardEvent("keydown", { key: " " }));
    el.dispatchEvent(new KeyboardEvent("keydown", { key: "a" }));

    expect(clicks).toBe(2);
});

test("only the focused item is highlighted, because hovering an item focuses it", () => {
    const css = styles.map((s) => ("cssText" in s ? s.cssText : "")).join("");
    expect(css).toContain(":host(:focus)");
    expect(css).not.toContain(":host(:hover");
});

test("a toggleable item is a checkbox that says whether it is active, with a check icon", async () => {
    const el = await mount();
    expect(el.getAttribute("role")).toBe("menuitem");
    expect(el.hasAttribute("aria-checked")).toBe(false);
    expect(el.shadowRoot!.querySelector("k-icon")).toBeNull();

    el.toggleable = true;
    await el.updateComplete;
    expect(el.getAttribute("role")).toBe("menuitemcheckbox");
    expect(el.getAttribute("aria-checked")).toBe("false");
    expect(el.shadowRoot!.querySelector("k-icon")?.getAttribute("name")).toBe("check");

    el.active = true;
    await el.updateComplete;
    expect(el.getAttribute("aria-checked")).toBe("true");
});
