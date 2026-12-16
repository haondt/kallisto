import { afterEach, expect, test } from "bun:test";
import "../../src/components/text-control/text-control.ts";
import type { KTextControl } from "../../src/components/text-control/text-control.ts";

afterEach(() => {
    document.body.innerHTML = "";
});

async function make(attrs: Record<string, string> = {}) {
    const el = document.createElement("k-text-control") as KTextControl;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.body.append(el);
    await el.updateComplete;
    return el;
}

function input(el: KTextControl) {
    return el.shadowRoot!.querySelector("input")!;
}
function submitted(el: KTextControl) {
    return (el as unknown as { formValue: unknown }).formValue;
}

test("submits its value, and reset restores the value attribute", async () => {
    const el = await make({ name: "n", value: "start" });
    el.value = "changed";
    await el.updateComplete;
    expect(submitted(el)).toBe("changed");

    el.formResetCallback();
    await el.updateComplete;
    expect(el.value).toBe("start");
});

test("autocomplete is off unless set", async () => {
    const plain = await make();
    const set = await make({ autocomplete: "email" });
    const empty = await make({ autocomplete: "" });

    expect(input(plain).getAttribute("autocomplete")).toBe("off");
    expect(input(set).getAttribute("autocomplete")).toBe("email");
    expect(input(empty).getAttribute("autocomplete")).toBe("");
});

test("draws only the input", async () => {
    const el = await make({ label: "ignored" });

    expect([...el.shadowRoot!.children].map((c) => c.tagName)).toEqual(["INPUT"]);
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

test("an empty status:color is the same as omitting it", async () => {
    document.body.innerHTML = `<k-text-control status:color=""></k-text-control>`;
    const el = document.querySelector("k-text-control") as KTextControl;
    await el.updateComplete;

    expect(el.statusColor).toBeNull();
});
