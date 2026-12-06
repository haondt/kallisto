import { afterEach, expect, test } from "bun:test";
import "../../src/components/checkbox-control/checkbox-control.ts";
import type { KCheckboxControl } from "../../src/components/checkbox-control/checkbox-control.ts";

afterEach(() => {
    document.body.innerHTML = "";
});

async function make(attrs: Record<string, string> = {}) {
    const el = document.createElement("k-checkbox-control") as KCheckboxControl;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.body.append(el);
    await el.updateComplete;
    return el;
}

function submitted(el: KCheckboxControl) {
    return (el as unknown as { formValue: unknown }).formValue;
}
function input(el: KCheckboxControl) {
    return el.shadowRoot!.querySelector("input")!;
}

test("submits nothing while unchecked and its value when checked", async () => {
    const el = await make({ name: "agree", value: "yes" });
    expect(submitted(el)).toBeNull();

    el.checked = true;
    await el.updateComplete;
    expect(submitted(el)).toBe("yes");
});

test("submits 'on' without a value", async () => {
    const el = await make({ name: "agree", checked: "" });

    expect(submitted(el)).toBe("on");
});

test("toggling fires change and updates checked", async () => {
    const el = await make();
    let changes = 0;
    el.addEventListener("change", () => changes++);
    input(el).checked = true;
    input(el).dispatchEvent(new Event("change", { bubbles: true }));
    await el.updateComplete;

    expect(el.checked).toBe(true);
    expect(changes).toBe(1);
});

test("reset goes back to the checked attribute", async () => {
    const on = await make({ checked: "" });
    const off = await make();
    on.checked = false;
    off.checked = true;
    on.formResetCallback();
    off.formResetCallback();

    expect(on.checked).toBe(true);
    expect(off.checked).toBe(false);
});

test("the label sits beside the box, not above the control", async () => {
    const el = await make({ label: "I agree" });

    expect(el.shadowRoot!.querySelector(".check [part='label']")?.textContent).toBe("I agree");
    expect(el.shadowRoot!.querySelectorAll("label")).toHaveLength(1);
});

test("the checked attribute changes the state until the user toggles it, and reset goes back to the attribute", async () => {
    const el = await make();
    el.setAttribute("checked", "");
    await el.updateComplete;
    expect(el.checked).toBe(true);

    el.checked = false;
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.removeAttribute("checked");
    el.setAttribute("checked", "");
    await el.updateComplete;
    expect(el.checked).toBe(false);

    el.formResetCallback();
    await el.updateComplete;
    expect(el.checked).toBe(true);
});
