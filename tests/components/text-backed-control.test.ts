import { beforeEach, expect, test } from "bun:test";
import "../../src/components/status/status.ts";
import type { KStatus } from "../../src/components/status/status.ts";
import "../../src/components/text-control/text-control.ts";
import { KallistoTextBackedControl } from "../../src/components/text-control/text-backed-control.ts";
import type { KTextControl } from "../../src/components/text-control/text-control.ts";
import { KTriggerStatusEvent } from "../../src/core/events/common.ts";
import { type Problem, problem } from "../../src/core/form/validity.ts";

class UpperControl extends KallistoTextBackedControl {
    protected normalizeText() {
        this.value = this.value.trim().toUpperCase();
    }
    protected check(): Problem[] {
        return this.value === "BAD" ? [problem("badInput", "bad")] : [];
    }
    protected get formValue() {
        return this.value;
    }
    protected override get textInputMode() {
        return "numeric";
    }
}
customElements.define("test-upper-control", UpperControl);

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(markup = `<test-upper-control></test-upper-control>`) {
    document.body.innerHTML = markup;
    const control = document.body.querySelector("test-upper-control") as UpperControl;
    await control.updateComplete;
    const inner = control.shadowRoot!.querySelector<KTextControl>("k-text-control")!;
    await inner.updateComplete;
    const changes: Event[] = [];
    document.body.addEventListener("change", (e) => changes.push(e));
    return { control, inner, changes };
}

function startEditing(control: UpperControl) {
    control.dispatchEvent(new FocusEvent("focusin", { bubbles: true, composed: true }));
}

function type(inner: KTextControl, text: string) {
    inner.value = text;
    inner.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
}

function pressEnter(control: UpperControl) {
    control.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, composed: true }));
}

test("the text is normalized when the user finishes with Enter, and the control then fires one change", async () => {
    const { control, inner, changes } = await mount();
    startEditing(control);
    type(inner, " abc ");
    expect(control.value).toBe(" abc ");

    pressEnter(control);

    expect(control.value).toBe("ABC");
    expect(changes.map((e) => e.target === control)).toEqual([true]);
});

test("the text is normalized when the user leaves the control", async () => {
    const { control, inner, changes } = await mount();
    startEditing(control);
    type(inner, "abc");

    control.dispatchEvent(new FocusEvent("focusout", { bubbles: true, composed: true }));

    expect(control.value).toBe("ABC");
    expect(changes.length).toBe(1);
});

test("finishing without an edit fires no change", async () => {
    const { control, changes } = await mount();
    startEditing(control);

    pressEnter(control);
    control.dispatchEvent(new FocusEvent("focusout", { bubbles: true, composed: true }));

    expect(changes).toEqual([]);
});

test("an edit that normalizes back to the text it began with fires no change", async () => {
    const { control, inner, changes } = await mount(`<test-upper-control value="ABC"></test-upper-control>`);
    startEditing(control);
    type(inner, "abc");

    pressEnter(control);

    expect(changes).toEqual([]);
});

test("the change of the text control inside is not heard outside, and commits the edit once", async () => {
    const { control, inner, changes } = await mount();
    startEditing(control);
    type(inner, "abc");

    inner.dispatchEvent(new Event("change", { bubbles: true, composed: true }));

    expect(control.value).toBe("ABC");
    expect(changes.map((e) => e.target === control)).toEqual([true]);
});

test("an edit back to the text before the last commit still fires a change", async () => {
    const { control, inner, changes } = await mount();
    startEditing(control);
    type(inner, "abc");
    pressEnter(control);
    type(inner, "abc");
    pressEnter(control);
    expect(changes.length).toBe(1);

    type(inner, "xyz");
    pressEnter(control);
    expect(changes.length).toBe(2);
});

test("the value attribute is normalized when the control loads", async () => {
    const { control, inner } = await mount(`<test-upper-control value=" abc"></test-upper-control>`);
    expect(control.value).toBe("ABC");
    expect(inner.value).toBe("ABC");
});

test("reset restores the normalized value attribute, however much was typed since", async () => {
    const { control, inner } = await mount(`<test-upper-control value="abc"></test-upper-control>`);
    startEditing(control);
    type(inner, "zzz");
    await control.updateComplete;

    control.formResetCallback();
    await control.updateComplete;
    await inner.updateComplete;

    expect(control.value).toBe("ABC");
    expect(inner.value).toBe("ABC");
});

test("a k:trigger:status event sets the status shown by the text control inside, through the control's own events", async () => {
    const { control, inner } = await mount();
    const sources: string[] = [];
    for (const type of ["k:before:status", "k:after:status"]) {
        document.body.addEventListener(type, (e) =>
            sources.push((e as CustomEvent).detail.source === control ? "control" : "other"),
        );
    }

    control.dispatchEvent(new KTriggerStatusEvent(null, { state: "danger" }));
    await new Promise((resolve) => setTimeout(resolve));

    expect(sources).toEqual(["control", "control"]);
    expect(inner.shadowRoot!.querySelector<KStatus>("k-status")?.state).toBe("danger");
});

test("the text control inside takes the placeholder, the input mode, and no capitals unless the host asks for them", async () => {
    const { inner } = await mount(`<test-upper-control placeholder="Type"></test-upper-control>`);
    expect([inner.placeholder, inner.inputmode, inner.getAttribute("autocapitalize")]).toEqual([
        "Type",
        "numeric",
        "off",
    ]);

    const { inner: capitalized } = await mount(`<test-upper-control autocapitalize="words"></test-upper-control>`);
    expect(capitalized.getAttribute("autocapitalize")).toBe("words");
});

test("the control's problems come from its own check", async () => {
    const { control, inner } = await mount();
    type(inner, "BAD");
    await control.updateComplete;
    expect(control.problems.map((p) => p.message)).toEqual(["bad"]);
});
