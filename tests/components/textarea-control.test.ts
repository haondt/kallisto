import { afterEach, expect, test } from "bun:test";
import "../../src/components/textarea-control/textarea-control.ts";
import type { KTextareaControl } from "../../src/components/textarea-control/textarea-control.ts";

afterEach(() => {
    document.body.innerHTML = "";
});

async function make(attrs: Record<string, string> = {}) {
    const el = document.createElement("k-textarea-control") as KTextareaControl;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.body.append(el);
    await el.updateComplete;
    return el;
}

test("renders a textarea with the value and rows", async () => {
    const el = await make({ value: "hello", rows: "5" });
    const area = el.shadowRoot!.querySelector("textarea")!;

    expect(area.value).toBe("hello");
    expect(area.getAttribute("rows")).toBe("5");
});

test("submits what the user typed, and reset restores the value attribute", async () => {
    const el = await make({ name: "n", value: "start" });
    const area = el.shadowRoot!.querySelector("textarea")!;
    area.value = "typed";
    area.dispatchEvent(new Event("input", { bubbles: true }));
    await el.updateComplete;
    expect((el as unknown as { formValue: unknown }).formValue).toBe("typed");

    el.formResetCallback();
    await el.updateComplete;
    expect(el.value).toBe("start");
});

test("the value attribute changes the value until the user edits it, and reset goes back to the attribute", async () => {
    const el = await make({ value: "a" });
    el.setAttribute("value", "b");
    await el.updateComplete;
    expect(el.value).toBe("b");

    el.value = "typed";
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.setAttribute("value", "a");
    await el.updateComplete;
    expect(el.value).toBe("typed");

    el.formResetCallback();
    await el.updateComplete;
    expect(el.value).toBe("a");
    el.setAttribute("value", "b");
    await el.updateComplete;
    expect(el.value).toBe("b");
});
