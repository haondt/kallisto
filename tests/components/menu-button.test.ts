import { beforeEach, expect, test } from "bun:test";
import "../../src/components/menu-button/menu-button.ts";
import "../../src/components/menu-item/menu-item.ts";
import type { KMenuButton } from "../../src/components/menu-button/menu-button.ts";
import { KTriggerOffEvent, KTriggerOnEvent, KTriggerToggleEvent } from "../../src/core/events/common.ts";

// happy-dom has no popover API.
HTMLElement.prototype.showPopover ??= () => {};
HTMLElement.prototype.hidePopover ??= () => {};

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount() {
    document.body.innerHTML = `<k-menu-button label="Actions" variant="border"><k-menu-item>One</k-menu-item></k-menu-button>`;
    const menuButton = document.querySelector("k-menu-button") as KMenuButton;
    await menuButton.updateComplete;
    const button = menuButton.shadowRoot!.querySelector("k-button")!;
    return { menuButton, button };
}

test("clicking the button opens and closes the menu, and open follows", async () => {
    const { menuButton, button } = await mount();

    button.click();
    await menuButton.updateComplete;
    expect(menuButton.open).toBe(true);
    expect(menuButton.hasAttribute("open")).toBe(true);

    button.click();
    await menuButton.updateComplete;
    expect(menuButton.open).toBe(false);
});

test("the button gets the variant, color, disabled and loading, and the label", async () => {
    const { menuButton, button } = await mount();
    menuButton.color = "danger";
    menuButton.disabled = true;
    menuButton.loading = true;
    await menuButton.updateComplete;

    expect([button.variant, button.color, button.disabled, button.loading]).toEqual(["border", "danger", true, true]);
    expect(button.textContent).toContain("Actions");
});

test("a passive menu button fires the request event and stays closed", async () => {
    const { menuButton, button } = await mount();
    menuButton.passive = true;
    await menuButton.updateComplete;
    const seen: string[] = [];
    for (const type of ["k:before:on", "k:after:on"]) menuButton.addEventListener(type, () => seen.push(type));

    button.click();
    await menuButton.updateComplete;

    expect(seen).toEqual(["k:before:on"]);
    expect(menuButton.open).toBe(false);
});

test("k:trigger:on, k:trigger:off and k:trigger:toggle sent to the button open and close its menu", async () => {
    const { menuButton } = await mount();

    menuButton.dispatchEvent(new KTriggerOnEvent(menuButton));
    await menuButton.updateComplete;
    expect(menuButton.open).toBe(true);

    menuButton.dispatchEvent(new KTriggerOffEvent(menuButton));
    await menuButton.updateComplete;
    expect(menuButton.open).toBe(false);

    menuButton.dispatchEvent(new KTriggerToggleEvent(menuButton));
    await menuButton.updateComplete;
    expect(menuButton.open).toBe(true);
});
