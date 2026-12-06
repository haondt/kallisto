import { afterEach, expect, test } from "bun:test";
import "../../src/components/number-control/number-control.ts";
import "../../src/components/text-control/text-control.ts";
import type { KNumberControl } from "../../src/components/number-control/number-control.ts";
import type { KTextControl } from "../../src/components/text-control/text-control.ts";

afterEach(() => {
    document.body.innerHTML = "";
});

async function make(attrs: Record<string, string> = {}, wrap = "") {
    const el = document.createElement("k-text-control") as KTextControl;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (wrap) {
        const outer = document.createElement("div");
        outer.innerHTML = wrap;
        outer.firstElementChild!.append(el);
        document.body.append(outer);
    } else {
        document.body.append(el);
    }
    await el.updateComplete;
    return el;
}

function heard(el: HTMLElement) {
    const events: { valid: boolean; messages: string[] }[] = [];
    el.addEventListener("k:after:validate", (e) =>
        events.push({ valid: e.detail.valid, messages: e.detail.reportedProblems.map((p) => p.message) }),
    );
    return events;
}
async function fire(el: Element, type: "input" | "focusin" | "focusout") {
    el.dispatchEvent(
        type === "input"
            ? new Event("input", { bubbles: true, composed: true })
            : new FocusEvent(type, { bubbles: true, composed: true }),
    );
    await Bun.sleep(0);
    await (el as KTextControl).updateComplete;
}
function showsProblems(el: KTextControl) {
    return (el as unknown as { internals: { states: Set<string> } }).internals.states.has("reporting");
}
function inner(el: Element) {
    return el.shadowRoot!.querySelector("input")!;
}

test("an error makes the control invalid and is reported, first among its messages", async () => {
    const el = await make({ required: "" });
    const events = heard(el);
    el.error = "Taken";
    await el.updateComplete;

    expect(el.problems.map((p) => p.message)[0]).toBe("Taken");
    expect(el.reportedProblems[0]?.message).toBe("Taken");
    expect(events.at(-1)?.valid).toBe(false);
    expect(events.at(-1)?.messages[0]).toBe("Taken");
    expect(showsProblems(el)).toBe(true);
    expect(inner(el).getAttribute("aria-invalid")).toBe("true");
});

test("removing the error takes only its own message away", async () => {
    const el = await make();
    el.error = "Taken";
    await el.updateComplete;
    const events = heard(el);

    el.error = "";
    await el.updateComplete;

    expect(el.reportedProblems).toEqual([]);
    expect(events).toEqual([{ valid: true, messages: [] }]);
    expect(inner(el).hasAttribute("aria-invalid")).toBe(false);
});

test("the error is the one problem marked as from the error property, and removing it leaves the others", async () => {
    const el = await make({ required: "" });
    el.dispatchEvent(new Event("invalid", { cancelable: true }));
    el.error = "Taken";
    await el.updateComplete;

    expect(el.reportedProblems.map((p) => p.fromErrorProperty)).toEqual([true, undefined]);

    el.error = "";
    await el.updateComplete;

    expect(el.reportedProblems.map((p) => p.message)).toEqual(["This field is required."]);
});

test("an error the page sets while a trigger clears the old one is the page's: it asks for focus", async () => {
    const el = await make({ required: "", error: "Taken" });
    await el.updateComplete;
    const found = origins(el);

    el.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    el.error = "Taken again";
    await Bun.sleep(0);
    await el.updateComplete;

    expect(el.error).toBe("Taken again");
    expect(found).toContain(true);
});

test("an error that a trigger drops is replaced in one step", async () => {
    const el = await make({ required: "", error: "Taken" });
    await el.updateComplete;
    const events = heard(el);

    await fire(el, "input");

    expect(el.error).toBe("");
    expect(events).toHaveLength(1);
    expect(events[0]?.messages).toEqual(el.problems.map((p) => p.message));
    expect(events[0]?.messages).not.toContain("Taken");
});

test("a control on its own validates on blur by default, then on every input", async () => {
    const el = await make({ required: "" });
    const events = heard(el);

    await fire(el, "focusout");
    expect(events).toEqual([{ valid: false, messages: el.problems.map((p) => p.message) }]);
    expect(showsProblems(el)).toBe(true);
    expect(inner(el).getAttribute("aria-invalid")).toBe("true");

    el.value = "x";
    await fire(el, "input");
    expect(events.at(-1)).toEqual({ valid: true, messages: [] });
    expect(showsProblems(el)).toBe(false);
    expect(inner(el).hasAttribute("aria-invalid")).toBe(false);

    el.value = "";
    await fire(el, "input");
    expect(events.at(-1)).toEqual({ valid: false, messages: el.problems.map((p) => p.message) });
    expect(inner(el).getAttribute("aria-invalid")).toBe("true");
});

test("the settings come from the control, or the nearest element around it that has them", async () => {
    const own = await make({ required: "", validateon: "focus" }, '<div validateon="blur">');
    const events = heard(own);
    await fire(own, "focusout");
    expect(events).toEqual([]);
    await fire(own, "focusin");
    expect(events).toHaveLength(1);

    const outer = document.createElement("section");
    outer.setAttribute("validateon", "none");
    outer.innerHTML = '<div validateon="blur"><k-text-control required></k-text-control></div>';
    document.body.append(outer);
    const nested = outer.querySelector("k-text-control")!;
    await nested.updateComplete;
    const nestedEvents = heard(nested);
    await fire(nested, "focusout");
    expect(nestedEvents).toHaveLength(1);

    const none = await make({ required: "", validateon: "none" });
    const noneEvents = heard(none);
    await fire(none, "focusout");
    expect(noneEvents).toEqual([]);
});

test("clearvalidationon takes the message away without validating, and says so once", async () => {
    const el = await make({ required: "", validateon: "blur", clearvalidationon: "invalid:input" });
    await fire(el, "focusout");
    const events = heard(el);

    await fire(el, "input");
    expect(events).toEqual([{ valid: false, messages: [] }]);
    expect(el.reportedProblems).toEqual([]);

    await fire(el, "input");
    expect(events).toHaveLength(1);
});

test("a submit's invalid event makes the control show its problems", async () => {
    const el = await make({ required: "" });
    el.dispatchEvent(new Event("invalid", { cancelable: true }));

    expect(showsProblems(el)).toBe(true);
    expect(el.reportedProblems).toEqual(el.problems);
    expect(inner(el).getAttribute("aria-invalid")).toBe("true");
});

test("a control inside another control leaves the events to the outer one", async () => {
    const el = document.createElement("k-number-control") as KNumberControl;
    el.setAttribute("required", "");
    document.body.append(el);
    await el.updateComplete;
    const events = heard(el);
    const part = el.shadowRoot!.querySelector("k-text-control")!;
    await (part as KTextControl).updateComplete;

    await fire(part, "focusout");

    expect(events).toHaveLength(1);
    expect(events[0]?.messages).toEqual(el.problems.map((p) => p.message));
});

test("a control made of another control flags the input inside it, and clears it", async () => {
    const el = document.createElement("k-number-control") as KNumberControl;
    el.setAttribute("required", "");
    document.body.append(el);
    await el.updateComplete;
    const part = el.shadowRoot!.querySelector("k-text-control") as KTextControl;
    await part.updateComplete;

    function native() {
        return part.shadowRoot!.querySelector("input")!;
    }

    await fire(part, "focusout");
    await Bun.sleep(0);
    expect(native().getAttribute("aria-invalid")).toBe("true");
    expect(el.hasAttribute("aria-invalid")).toBe(false);
    expect(part.hasAttribute("aria-invalid")).toBe(false);

    el.value = "5";
    await fire(el, "input");
    await Bun.sleep(0);
    expect(native().hasAttribute("aria-invalid")).toBe(false);
});

function origins(el: HTMLElement) {
    const found: boolean[] = [];
    el.addEventListener("k:after:validate", (e) => found.push(e.detail.requestsFocus));
    return found;
}

test("the browser's invalid is cancelled by the control and reported as asking for focus", async () => {
    const el = await make({ required: "" });
    const found = origins(el);
    const invalid = new Event("invalid", { cancelable: true });
    el.dispatchEvent(invalid);

    expect(invalid.defaultPrevented).toBe(true);
    expect(found).toEqual([true]);
});

test("the control's own checks don't ask for focus", async () => {
    const el = await make({ required: "" });
    const found = origins(el);
    await fire(el, "focusout");

    expect(found).toEqual([false]);
});

test("setting an error reports it once, asking for focus", async () => {
    const el = await make();
    const found = origins(el);
    el.error = "Taken";
    await el.updateComplete;

    expect(found).toEqual([true]);
});
