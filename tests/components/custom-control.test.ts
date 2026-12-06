import { afterEach, expect, test } from "bun:test";
import "../../src/components/field/field.ts";
import "../../src/components/custom-control/custom-control.ts";
import type { KCustomControl } from "../../src/components/custom-control/custom-control.ts";
import type { KField } from "../../src/components/field/field.ts";
import { KAfterValidateEvent, KAfterValueEvent } from "../../src/core/events/common.ts";

afterEach(() => {
    document.body.innerHTML = "";
});

async function make(attrs: Record<string, string> = {}, inner = `<input name="inner">`) {
    const el = document.createElement("k-custom-control") as KCustomControl;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.innerHTML = inner;
    document.body.append(el);
    await el.updateComplete;
    return { el, native: el.querySelector<HTMLInputElement>("input, textarea, select")! };
}

function submitted(el: KCustomControl) {
    return (el as unknown as { formValue: unknown }).formValue;
}

// What the form was last given, which the test stand-in for ElementInternals records.
function givenToForm(el: KCustomControl) {
    return (el as unknown as { internals: { formValue: unknown } }).internals.formValue;
}

test("submits the native element's value, and follows its edits", async () => {
    const { el, native } = await make({ name: "n" });
    native.value = "typed";
    native.dispatchEvent(new Event("input", { bubbles: true }));
    await el.updateComplete;

    expect(submitted(el)).toBe("typed");
    expect(el.value).toBe("typed");
});

test("setting the value sets the native element's", async () => {
    const { el, native } = await make({ name: "n" });
    el.value = "set";

    expect(native.value).toBe("set");
});

test("reset restores the native element's default value, and gives it to the form", async () => {
    const { el, native } = await make({ name: "n" }, `<input value="start">`);
    el.value = "changed";
    await el.updateComplete;
    expect(givenToForm(el)).toBe("changed");

    el.formResetCallback();
    await el.updateComplete;

    expect(native.value).toBe("start");
    expect(submitted(el)).toBe("start");
    expect(givenToForm(el)).toBe("start");
});

test("reset restores a select's first value", async () => {
    const { el, native } = await make(
        { name: "n" },
        `<select><option value="a">A</option><option value="b" selected>B</option></select>`,
    );
    native.value = "a";
    native.dispatchEvent(new Event("change", { bubbles: true }));
    await el.updateComplete;
    expect(givenToForm(el)).toBe("a");

    el.formResetCallback();
    await el.updateComplete;

    expect(native.value).toBe("b");
    expect(givenToForm(el)).toBe("b");
});

test("a k:after:value event sets what is submitted, and goes no further", async () => {
    const { el } = await make({ name: "n" }, `<div class="widget"></div>`);
    const outer: Event[] = [];
    document.body.addEventListener(KAfterValueEvent.type, (e) => outer.push(e));

    el.dispatchEvent(new KAfterValueEvent(null, "from widget"));
    await el.updateComplete;

    expect(givenToForm(el)).toBe("from widget");
    expect(el.value).toBe("from widget");
    expect(outer).toEqual([]);
});

test("a k:after:value of null, a File or FormData is submitted as it is", async () => {
    const { el } = await make({ name: "n" }, `<div class="widget"></div>`);
    const file = new File(["x"], "x.txt");
    const data = new FormData();

    el.dispatchEvent(new KAfterValueEvent(null, null));
    await el.updateComplete;
    expect(givenToForm(el)).toBeNull();

    el.dispatchEvent(new KAfterValueEvent(null, file));
    await el.updateComplete;
    expect(givenToForm(el)).toBe(file);
    expect(el.value).toBeNull();

    el.dispatchEvent(new KAfterValueEvent(null, data));
    await el.updateComplete;
    expect(givenToForm(el)).toBe(data);
});

test("the last write wins, between k:after:value and the anchor's own events", async () => {
    const { el, native } = await make({ name: "n" }, `<input type="checkbox">`);
    native.addEventListener("change", () =>
        el.dispatchEvent(new KAfterValueEvent(null, native.checked ? "yes" : null)),
    );

    native.checked = true;
    native.dispatchEvent(new Event("change", { bubbles: true }));
    await el.updateComplete;
    expect(givenToForm(el)).toBe("yes");

    native.checked = false;
    native.dispatchEvent(new Event("change", { bubbles: true }));
    await el.updateComplete;
    expect(givenToForm(el)).toBeNull();
});

test("reset restores the value the control first held when the content has no default", async () => {
    const { el } = await make({ name: "n" }, `<div class="widget"></div>`);
    el.dispatchEvent(new KAfterValueEvent(null, "changed"));
    await el.updateComplete;

    el.formResetCallback();
    await el.updateComplete;

    expect(givenToForm(el)).toBe("");
});

test("the anchor is the first element with a value, even a custom element", async () => {
    class ValuedBox extends HTMLElement {
        value = "boxed";
    }
    customElements.define("k-test-valued-box", ValuedBox);
    const { el } = await make({ name: "n" }, `<div><k-test-valued-box></k-test-valued-box></div>`);

    expect(submitted(el)).toBe("boxed");
});

test("the anchor attribute picks the element that gets focus, ARIA and required", async () => {
    const { el } = await make(
        { name: "n", required: "", anchor: ".second" },
        `<input class="first"><input class="second">`,
    );
    const [first, second] = [...el.querySelectorAll("input")];

    expect(second!.hasAttribute("required")).toBe(true);
    expect(first!.hasAttribute("required")).toBe(false);
    expect(second!.getAttribute("form")).toBe("");
});

test("content with no anchor submits only what it gives", async () => {
    const { el } = await make({ name: "n" }, `<div class="widget"></div>`);
    expect(submitted(el)).toBe("");
    expect(el.problems).toEqual([]);
    expect(() => el.focus()).not.toThrow();
});

test("works with a textarea", async () => {
    const { el, native } = await make({ name: "n" }, `<textarea>text</textarea>`);

    expect(native.tagName).toBe("TEXTAREA");
    expect(submitted(el)).toBe("text");
});

test("takes the native element out of the form, so it isn't submitted twice", async () => {
    const { native } = await make({ name: "n" });

    expect(native.getAttribute("form")).toBe("");
});

test("a native element that arrives later is taken out too", async () => {
    const { el } = await make({ name: "n" }, "");
    const late = document.createElement("input");
    el.append(late);
    await Bun.sleep(0);
    await el.updateComplete;

    expect(late.getAttribute("form")).toBe("");
});

test("required and disabled pass on to the native element", async () => {
    const { el, native } = await make({ name: "n", required: "", disabled: "" });

    expect(native.hasAttribute("required")).toBe(true);
    expect(native.hasAttribute("disabled")).toBe(true);

    el.removeAttribute("required");
    await Bun.sleep(0);
    expect(native.hasAttribute("required")).toBe(false);
});

test("the native element's constraints are the control's problems", async () => {
    const { el, native } = await make({ name: "n" }, `<input required>`);

    expect(el.problems.map((p) => p.flag)).toEqual(["valueMissing"]);
    expect(el.problems[0]?.message).not.toBe("");

    native.value = "x";
    native.dispatchEvent(new Event("input", { bubbles: true }));
    await el.updateComplete;

    expect(el.problems).toEqual([]);
});

test("a field names the native element", async () => {
    const field = document.createElement("k-field") as KField;
    field.setAttribute("label", "Nickname");
    field.setAttribute("description", "What friends call you");
    field.innerHTML = `<k-custom-control name="n"><input></k-custom-control>`;
    document.body.append(field);
    const el = field.querySelector("k-custom-control") as KCustomControl;
    await field.updateComplete;
    await el.updateComplete;
    const native = el.querySelector("input")!;

    expect(native.getAttribute("aria-label")).toBe("Nickname");
    expect(native.getAttribute("aria-description")).toBe("What friends call you");
});

test("reports to its field and flags the native element as invalid", async () => {
    const { el, native } = await make({ name: "n" }, `<input required>`);
    const heard: string[][] = [];
    el.addEventListener(KAfterValidateEvent.type, (e) =>
        heard.push((e as KAfterValidateEvent).detail.reportedProblems.map((p) => p.message)),
    );
    el.dispatchEvent(new Event("invalid", { cancelable: true }));
    await el.updateComplete;

    expect(heard).toHaveLength(1);
    expect(heard[0]).toHaveLength(1);
    expect(native.getAttribute("aria-invalid")).toBe("true");
});

test("a message goes once the native element holds a valid value", async () => {
    const { el, native } = await make({ name: "n" }, `<input required>`);
    el.dispatchEvent(new Event("invalid", { cancelable: true }));
    await el.updateComplete;
    expect(el.reportedProblems).toHaveLength(1);

    native.value = "x";
    native.dispatchEvent(new Event("input", { bubbles: true }));
    await el.updateComplete;
    await Bun.sleep(0);

    expect(el.reportedProblems).toEqual([]);
});

test("focusing the control focuses the native element", async () => {
    const { el, native } = await make({ name: "n" });
    let focused = false;
    native.focus = () => {
        focused = true;
    };
    el.focus();

    expect(focused).toBe(true);
});
