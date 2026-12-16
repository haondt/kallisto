import { afterEach, expect, test } from "bun:test";
import "../../src/components/select-control/select-control.ts";
import type { KSelectControl } from "../../src/components/select-control/select-control.ts";
import type { KBeforeSearchEvent } from "../../src/core/events/common.ts";

// happy-dom has no popover API.
HTMLElement.prototype.showPopover ??= () => {};
HTMLElement.prototype.hidePopover ??= () => {};

afterEach(() => {
    document.body.innerHTML = "";
});

const OPTIONS =
    '<option value="r">Red</option><option value="g" disabled>Green</option><option value="b">Blue</option>';

async function make(attrs: Record<string, string> = {}, options = OPTIONS) {
    const el = document.createElement("k-select-control") as KSelectControl;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.innerHTML = options;
    document.body.append(el);
    await el.updateComplete;
    return el;
}

function submitted(el: KSelectControl) {
    return (el as unknown as { formValue: unknown }).formValue;
}
function items(el: KSelectControl) {
    return [...el.shadowRoot!.querySelectorAll<HTMLElement>(".option")];
}
function trigger(el: KSelectControl) {
    return el.shadowRoot!.querySelector<HTMLElement>(".trigger")!;
}
function key(el: KSelectControl, k: string) {
    return el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
}
function tick() {
    return new Promise((r) => setTimeout(r));
}

test("nothing is chosen until the user picks, and the placeholder shows", async () => {
    const el = await make({ placeholder: "Pick..." });

    expect(el.value).toBe("");
    expect(submitted(el)).toBeNull();
    expect(el.shadowRoot!.querySelector(".value")!.textContent).toBe("Pick...");
});

test("an option with selected is chosen to start with", async () => {
    const el = await make({}, '<option value="a">A</option><option value="b" selected>B</option>');

    expect(el.value).toBe("b");
    expect(el.shadowRoot!.querySelector(".value")!.textContent).toBe("B");
    expect(submitted(el)).toBe("b");
});

test("opening and picking an option chooses it, closes, and fires change", async () => {
    const el = await make({ name: "c" });
    let changes = 0;
    el.addEventListener("change", () => changes++);
    trigger(el).click();
    await el.updateComplete;
    expect(el.open).toBe(true);

    items(el)[2]!.click();
    await el.updateComplete;

    expect(el.value).toBe("b");
    expect(el.open).toBe(false);
    expect(changes).toBe(1);
});

test("picking fires input, then change", async () => {
    const el = await make({ name: "c" });
    const heard: string[] = [];
    el.addEventListener("input", () => heard.push("input"));
    el.addEventListener("change", () => heard.push("change"));
    trigger(el).click();
    await el.updateComplete;
    items(el)[2]!.click();
    await el.updateComplete;

    expect(heard).toEqual(["input", "change"]);
});

test("a disabled option can't be picked", async () => {
    const el = await make();
    trigger(el).click();
    await el.updateComplete;
    items(el)[1]!.click();
    await el.updateComplete;

    expect(el.value).toBe("");
    expect(el.open).toBe(true);
});

test("arrow keys skip disabled options and Enter picks the active one", async () => {
    const el = await make();
    key(el, "ArrowDown");
    await el.updateComplete;
    expect(el.open).toBe(true);

    key(el, "ArrowDown");
    key(el, "Enter");
    await el.updateComplete;

    expect(el.value).toBe("b");
});

test("Escape closes without choosing", async () => {
    const el = await make();
    trigger(el).click();
    await el.updateComplete;
    key(el, "Escape");
    await el.updateComplete;

    expect(el.open).toBe(false);
    expect(el.value).toBe("");
});

test("multiple chooses several and submits one entry each under the name", async () => {
    const el = await make({ multiple: "", name: "c" });
    trigger(el).click();
    await el.updateComplete;
    items(el)[0]!.click();
    items(el)[2]!.click();
    await el.updateComplete;

    expect(el.values).toEqual(["r", "b"]);
    expect(el.open).toBe(true);
    expect((submitted(el) as FormData).getAll("c")).toEqual(["r", "b"]);
    expect(el.shadowRoot!.querySelector(".value")!.textContent).toBe("2 selected");
    expect(el.shadowRoot!.querySelector("k-chip")).toBeNull();
});

test("value is a string, and with multiple an array, which htmx 4 sends one entry at a time", async () => {
    const single = await make();
    trigger(single).click();
    await single.updateComplete;
    items(single)[2]!.click();
    await single.updateComplete;
    expect(single.value).toBe("b");

    const several = await make({ multiple: "" });
    trigger(several).click();
    await several.updateComplete;
    items(several)[0]!.click();
    items(several)[2]!.click();
    await several.updateComplete;
    expect(several.value).toEqual(["r", "b"]);
    expect(several.value).toEqual(several.values);
});

test("with multiple the trigger counts the choices, and picking one again removes it", async () => {
    const el = await make({ multiple: "", name: "c", placeholder: "Add one" });
    function text() {
        return el.shadowRoot!.querySelector(".value")!.textContent;
    }
    expect(text()).toBe("Add one");

    trigger(el).click();
    await el.updateComplete;
    items(el)[0]!.click();
    await el.updateComplete;
    expect(text()).toBe("1 selected");

    items(el)[2]!.click();
    items(el)[0]!.click();
    await el.updateComplete;
    expect(el.values).toEqual(["b"]);
    expect(text()).toBe("1 selected");
});

test("reset goes back to the selected options", async () => {
    const el = await make({}, '<option value="a" selected>A</option><option value="b">B</option>');
    trigger(el).click();
    await el.updateComplete;
    items(el)[1]!.click();
    await el.updateComplete;
    el.formResetCallback();

    expect(el.value).toBe("a");
});

test("the choice survives the page replacing the options", async () => {
    const el = await make({}, '<option value="a" selected>A</option>');
    el.innerHTML = '<option value="z">Z</option>';
    await tick();
    await el.updateComplete;

    expect(el.value).toBe("a");
    expect(el.shadowRoot!.querySelector(".value")!.textContent).toBe("A");
    expect(items(el).map((o) => o.textContent!.trim())).toEqual(["Z"]);
});

test("searchable filters by the typed text and fires k:before:search, which can be cancelled to supply options", async () => {
    const el = await make({ searchable: "" });
    const queries: string[] = [];
    el.addEventListener("k:before:search", (e) => queries.push((e as KBeforeSearchEvent).detail.query));
    trigger(el).click();
    await el.updateComplete;
    const search = el.shadowRoot!.querySelector("k-text-control")!;
    search.value = "bl";
    search.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    await el.updateComplete;

    expect(queries).toEqual(["", "bl"]);
    expect(items(el).map((o) => o.textContent!.trim())).toEqual(["Blue"]);

    el.addEventListener("k:before:search", (e) => e.preventDefault());
    search.value = "zz";
    search.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(items(el)).toHaveLength(3);
});

test("passive fires k:before:search but doesn't filter the options", async () => {
    const el = await make({ searchable: "", "data-k-passive": "" });
    const queries: string[] = [];
    el.addEventListener("k:before:search", (e) => queries.push((e as KBeforeSearchEvent).detail.query));
    trigger(el).click();
    await el.updateComplete;
    const search = el.shadowRoot!.querySelector("k-text-control")!;
    search.value = "zz";
    search.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    await el.updateComplete;

    expect(queries).toEqual(["", "zz"]);
    expect(items(el)).toHaveLength(3);
});

test("search events stay inside the select", async () => {
    const el = await make({ searchable: "" });
    let outside = 0;
    document.addEventListener("input", () => outside++);
    trigger(el).click();
    await el.updateComplete;
    el.shadowRoot!.querySelector("k-text-control")!.dispatchEvent(
        new Event("input", { bubbles: true, composed: true }),
    );

    expect(outside).toBe(0);
});

test("a disabled select doesn't open", async () => {
    const el = await make({ disabled: "" });
    trigger(el).click();
    await el.updateComplete;

    expect(el.open).toBe(false);
});

test("options that arrive later choose by their selected attribute until the user has chosen", async () => {
    const el = await make({}, "");
    el.innerHTML = '<option value="a">A</option><option value="b" selected>B</option>';
    await tick();
    await el.updateComplete;

    expect(el.value).toBe("b");
});

test("the page changing the options doesn't override a choice the user made", async () => {
    const el = await make({}, '<option value="a" selected>A</option><option value="b">B</option>');
    trigger(el).click();
    await el.updateComplete;
    items(el)[1]!.click();
    await el.updateComplete;
    el.querySelector("option")!.textContent = "Alpha";
    await tick();
    await el.updateComplete;

    expect(el.value).toBe("b");
});

test("reset after the user chose goes back to the selected options, which then apply again", async () => {
    const el = await make({}, '<option value="a" selected>A</option><option value="b">B</option>');
    trigger(el).click();
    await el.updateComplete;
    items(el)[1]!.click();
    await el.updateComplete;
    el.formResetCallback();
    el.querySelectorAll("option")[1]!.setAttribute("selected", "");
    await tick();
    await el.updateComplete;

    expect(el.value).toBe("b");
});
