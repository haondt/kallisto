import { afterEach, expect, test } from "bun:test";
import { html, type TemplateResult } from "lit";
import "../../src/components/checkbox-control/checkbox-control.ts";
import "../../src/components/field/field.ts";
import "../../src/components/number-control/number-control.ts";
import "../../src/components/select-control/select-control.ts";
import "../../src/components/textarea-control/textarea-control.ts";
import "../../src/core/i18n/languages/fr/index.ts";
import "../../src/components/text-control/text-control.ts";
import type { KField } from "../../src/components/field/field.ts";
import type { KTextControl } from "../../src/components/text-control/text-control.ts";
import type { KControlNoteEvent } from "../../src/core/events/common.ts";
import { KallistoFormControl } from "../../src/core/form/control.ts";

afterEach(() => {
    document.body.innerHTML = "";
});

async function make(attrs: Record<string, string> = {}, html = '<k-text-control name="n"></k-text-control>') {
    const el = document.createElement("k-field") as KField;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.innerHTML = html;
    document.body.append(el);
    await el.updateComplete;
    // The first-invalid focus guard lasts until the next task, so one test's doesn't carry into the next.
    await Bun.sleep(5);
    return el;
}

function part(el: KField, name: string) {
    return el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
}
function control(el: KField) {
    return el.querySelector("k-text-control")!;
}
// The native element a control passes its ARIA attributes to.
function inner(c: Element) {
    return c.shadowRoot!.querySelector("input")!;
}
// The error part's messages, which sit on a line each.
function lines(el: KField) {
    const out: string[] = [""] as string[];
    for (const node of part(el, "error").childNodes) {
        if (node.nodeName === "BR") out.push("");
        else if (node.nodeType === 3) out[out.length - 1] += node.textContent ?? "";
    }
    return out.filter(Boolean);
}

test("shows the label, and clicking it focuses the first control", async () => {
    const el = await make({ label: "Email" });
    let focused = 0;
    control(el).focus = () => focused++;
    part(el, "label").click();

    expect(part(el, "label").textContent).toBe("Email");
    expect(focused).toBe(1);
});

test("shows no label when there isn't one", async () => {
    const el = await make();

    expect(el.shadowRoot!.querySelector("[part='label']")).toBeNull();
});

test("shows the description from the attribute or the slot, and hides it otherwise", async () => {
    const none = await make();
    const attr = await make({ description: "Plain" });
    const slotted = await make({}, '<k-text-control></k-text-control><b slot="description">Rich</b>');

    expect(part(none, "description").hidden).toBe(true);
    expect(part(attr, "description").hidden).toBe(false);
    expect(part(attr, "description").textContent).toContain("Plain");
    expect(part(slotted, "description").hidden).toBe(false);
});

test("shows a slotted description that has no text", async () => {
    const el = await make({}, '<k-text-control></k-text-control><img slot="description" alt="Help" />');

    expect(part(el, "description").hidden).toBe(false);
});

test("names and describes the controls inside", async () => {
    const el = await make({ label: "Email", description: "Not shared" }, "<k-text-control></k-text-control>");

    expect(inner(control(el)).getAttribute("aria-label")).toBe("Email");
    expect(inner(control(el)).getAttribute("aria-description")).toBe("Not shared");
});

test("a control with its own label keeps it", async () => {
    const el = await make({ label: "Terms" }, '<k-checkbox-control label="I agree"></k-checkbox-control>');

    expect(inner(el.querySelector("k-checkbox-control")!).hasAttribute("aria-label")).toBe(false);
});

test("a checkbox without a label of its own takes the field's", async () => {
    const el = await make({ label: "Terms" }, "<k-checkbox-control></k-checkbox-control>");

    expect(inner(el.querySelector("k-checkbox-control")!).getAttribute("aria-label")).toBe("Terms");
});

test("updates the names it gave, and removes them", async () => {
    const el = await make({ label: "Email" });
    el.label = "Mail";
    await el.updateComplete;
    expect(inner(control(el)).getAttribute("aria-label")).toBe("Mail");

    el.label = "";
    await el.updateComplete;
    expect(inner(control(el)).hasAttribute("aria-label")).toBe(false);
});

test("the field writes nothing onto the controls themselves", async () => {
    const el = await make({ label: "Email", description: "Not shared" });

    expect(control(el).hasAttribute("aria-label")).toBe(false);
    expect(control(el).hasAttribute("aria-description")).toBe(false);
});

test("every control inside is named, and the nearest field is the one that counts", async () => {
    const el = await make(
        { label: "Outer" },
        '<k-text-control></k-text-control><k-field label="Inner"><k-text-control></k-text-control></k-field>',
    );
    const [first, second] = [...el.querySelectorAll("k-text-control")];
    await second!.updateComplete;

    expect(inner(first!).getAttribute("aria-label")).toBe("Outer");
    expect(inner(second!).getAttribute("aria-label")).toBe("Inner");
});

test("a composite control is named through the control inside it", async () => {
    const el = await make({ label: "Quantity" }, "<k-number-control></k-number-control>");
    const number = el.querySelector("k-number-control")!;
    const text = number.shadowRoot!.querySelector("k-text-control")!;
    await text.updateComplete;
    await Bun.sleep(0);

    expect(number.hasAttribute("aria-label")).toBe(false);
    expect(inner(text).getAttribute("aria-label")).toBe("Quantity");
});

test("a select's search box is named for what it does, not by the field", async () => {
    const el = await make(
        { label: "Region" },
        '<k-select-control searchable name="r"><option value="eu">Europe</option></k-select-control>',
    );
    const select = el.querySelector("k-select-control")!;
    await select.updateComplete;
    const search = select.shadowRoot!.querySelector("k-text-control")!;
    await search.updateComplete;
    await Bun.sleep(0);

    expect(select.shadowRoot!.querySelector("#control")!.getAttribute("aria-label")).toBe("Region");
    expect(inner(search).getAttribute("aria-label")).toBe("Search");
});

test("its own error shows under the controls and stays until the page removes it", async () => {
    const el = await make({ error: "Taken" });
    await control(el).updateComplete;
    expect(part(el, "error").hidden).toBe(false);
    expect(part(el, "error").textContent).toBe("Taken");

    await fire(el, control(el), "input");
    await fire(el, control(el), "focusout");
    expect(el.error).toBe("Taken");
    expect(part(el, "error").textContent).toBe("Taken");

    // It says nothing to the controls.
    expect(inner(control(el)).hasAttribute("aria-invalid")).toBe(false);

    el.error = "";
    await el.updateComplete;
    expect(part(el, "error").hidden).toBe(true);
});

test("a control's error shows in the field, makes the control invalid, and clears on input by default", async () => {
    const el = await make({}, '<k-text-control name="n" error="Taken"></k-text-control>');
    const c = control(el);
    await c.updateComplete;
    await el.updateComplete;
    expect(shown(el)).toBe("Taken");
    expect(inner(c).getAttribute("aria-invalid")).toBe("true");

    await fire(el, c, "input");

    expect(c.error).toBe("");
    expect(shown(el)).toBe("");
    expect(inner(c).hasAttribute("aria-invalid")).toBe(false);
});

test("messages from every control stack in order, with the field's own error last", async () => {
    const el = await make(
        { error: "Check the whole form" },
        '<k-text-control name="a" error="Taken"></k-text-control><k-text-control name="b" error="Too short"></k-text-control>',
    );
    for (const c of el.querySelectorAll("k-text-control")) await c.updateComplete;
    await el.updateComplete;

    expect(lines(el)).toEqual(["Taken", "Too short", "Check the whole form"]);
});

test("a control's new messages replace only its own", async () => {
    const el = await make(
        {},
        '<k-text-control name="a" error="Taken"></k-text-control><k-text-control name="b" error="Too short"></k-text-control>',
    );
    const [a, b] = [...el.querySelectorAll("k-text-control")];
    await a!.updateComplete;
    await b!.updateComplete;
    await el.updateComplete;

    a!.error = "";
    await a!.updateComplete;
    await el.updateComplete;
    expect(lines(el)).toEqual(["Too short"]);

    b!.error = "Still too short";
    await b!.updateComplete;
    await el.updateComplete;
    expect(lines(el)).toEqual(["Still too short"]);
});

test("a control that is removed takes its messages with it", async () => {
    const el = await make({}, '<k-text-control name="a" error="Taken"></k-text-control>');
    await control(el).updateComplete;
    await el.updateComplete;
    expect(shown(el)).toBe("Taken");

    control(el).remove();
    await Bun.sleep(0);
    el.requestUpdate();
    await el.updateComplete;
    expect(shown(el)).toBe("");
});

test("works around any content", async () => {
    const el = await make({ label: "Notes", error: "Oops" }, "<p>Just text</p>");

    expect(part(el, "error").textContent).toBe("Oops");
});

function invalid(c: Element) {
    const e = new Event("invalid", { cancelable: true });
    c.dispatchEvent(e);
    return e;
}

test("an invalid control's own message shows under it and the browser's bubble is cancelled", async () => {
    const el = await make({}, '<k-text-control name="n" required></k-text-control>');
    const c = control(el);
    let focused = 0;
    c.focus = () => focused++;

    expect(invalid(c).defaultPrevented).toBe(true);
    await el.updateComplete;

    expect(part(el, "error").hidden).toBe(false);
    expect(part(el, "error").textContent).toBe(c.problems[0]?.message ?? "");
    expect(inner(c).getAttribute("aria-invalid")).toBe("true");
    // Moving focus on submit is a `k-form`'s job: a field knows nothing past its own controls.
    expect(focused).toBe(0);
});

async function fire(el: KField, c: Element, type: string) {
    c.dispatchEvent(
        type === "input"
            ? new Event("input", { bubbles: true, composed: true })
            : new FocusEvent(type, { bubbles: true, composed: true }),
    );
    await Bun.sleep(0);
    await el.updateComplete;
}
function heard(c: HTMLElement) {
    const events: { valid: boolean; messages: string[] }[] = [];
    let invalids = 0;
    c.addEventListener("k:after:validate", (e) =>
        events.push({ valid: e.detail.valid, messages: e.detail.reportedProblems.map((p) => p.message) }),
    );
    c.addEventListener("invalid", () => invalids++);
    return { events, invalids: () => invalids };
}
async function type(el: KField, c: KTextControl, value: string) {
    c.value = value;
    await fire(el, c, "input");
}
function shown(el: KField) {
    return part(el, "error").hidden ? "" : part(el, "error").textContent;
}

test("by default a control waits for blur, then validates on every input", async () => {
    const el = await make({}, '<k-text-control name="n" required pattern="[0-9]+"></k-text-control>');
    const c = control(el);
    let focused = 0;
    c.focus = () => focused++;

    // Never blurred: focusing shows nothing.
    await fire(el, c, "focusin");
    expect(shown(el)).toBe("");

    await fire(el, c, "focusout");
    expect(shown(el)).toBe(c.problems[0]?.message ?? "");
    expect(shown(el)).not.toBe("");
    expect(focused).toBe(0);

    // Every input revalidates, so the message goes as soon as the value is right and returns when it is not.
    await type(el, c, "1b");
    expect(shown(el)).not.toBe("");
    await type(el, c, "12");
    expect(shown(el)).toBe("");

    await type(el, c, "x");
    expect(shown(el)).not.toBe("");
    await type(el, c, "");
    expect(shown(el)).not.toBe("");
});

test("blurring an empty required control shows its message", async () => {
    const el = await make({}, '<k-text-control name="n" required></k-text-control>');
    const c = control(el);
    await fire(el, c, "focusout");
    expect(shown(el)).toBe(c.problems[0]?.message ?? "");
    expect(shown(el)).not.toBe("");
});

test("validateon picks the triggers, and none turns them off", async () => {
    const el = await make({ validateon: "focus" }, '<k-text-control name="n" required></k-text-control>');
    const c = control(el);
    await fire(el, c, "focusout");
    expect(shown(el)).toBe("");
    await fire(el, c, "focusin");
    expect(shown(el)).toBe(c.problems[0]?.message ?? "");

    const message = shown(el);
    el.setAttribute("validateon", "none");
    el.setAttribute("clearvalidationon", "none");
    await type(el, c, "x");
    expect(shown(el)).toBe(message);
});

test("valid: and invalid: are whether the control is showing a message", async () => {
    const el = await make({ validateon: "invalid:blur" }, '<k-text-control name="n" required></k-text-control>');
    const c = control(el);
    await fire(el, c, "focusout");
    expect(shown(el)).toBe("");

    invalid(c);
    await el.updateComplete;
    await type(el, c, "x");
    await fire(el, c, "focusout");
    expect(shown(el)).toBe("");

    el.setAttribute("validateon", "valid:blur");
    await type(el, c, "");
    await fire(el, c, "focusout");
    expect(shown(el)).toBe(c.problems[0]?.message ?? "");
});

test("input doesn't fire on focus, so focus validates only when asked", async () => {
    const el = await make({ validateon: "focus" }, '<k-text-control name="n" required></k-text-control>');
    const c = control(el);
    await fire(el, c, "focusin");
    expect(shown(el)).toBe(c.problems[0]?.message ?? "");
    expect(shown(el)).not.toBe("");
});

test("a clear and a validate on the same event go straight to the new state", async () => {
    const el = await make(
        { validateon: "invalid:input", clearvalidationon: "invalid:input" },
        '<k-text-control name="n" required pattern="[0-9]+"></k-text-control>',
    );
    const c = control(el);
    invalid(c);
    await type(el, c, "a");
    const message = shown(el);
    expect(message).not.toBe("");

    const seen: string[] = [];
    const watch = new MutationObserver(() => seen.push(shown(el)));
    watch.observe(el.shadowRoot!, { subtree: true, childList: true, characterData: true, attributes: true });
    await type(el, c, "b");
    watch.disconnect();

    expect(seen.every((m) => m === message)).toBe(true);
    expect(shown(el)).toBe(message);
});

test("clearvalidationon removes the message without validating", async () => {
    const el = await make(
        { validateon: "none", clearvalidationon: "invalid:input" },
        '<k-text-control name="n" required></k-text-control>',
    );
    const c = control(el);
    invalid(c);
    await el.updateComplete;
    expect(shown(el)).toBe(c.problems[0]?.message ?? "");

    await fire(el, c, "input");
    expect(shown(el)).toBe("");
});

test("a control's error is dropped by the same rules as a client message", async () => {
    const el = await make({ validateon: "none" }, '<k-text-control name="n" error="Taken"></k-text-control>');
    const c = control(el);
    await c.updateComplete;
    await fire(el, c, "input");
    expect(c.error).toBe("Taken");
    expect(shown(el)).toBe("Taken");

    el.setAttribute("clearvalidationon", "input");
    await fire(el, c, "input");
    expect(c.error).toBe("");
    expect(shown(el)).toBe("");
});

test("a control's error that validateon drops is replaced by the control's own validity", async () => {
    const el = await make({}, '<k-text-control name="n" required error="Taken"></k-text-control>');
    const c = control(el);
    await c.updateComplete;
    await fire(el, c, "input");
    expect(c.error).toBe("");
    expect(shown(el)).toBe(c.problems[0]?.message ?? "");
    expect(shown(el)).not.toBe("Taken");
});

test("its own checks fire k:after:validate with the result, and never the native invalid", async () => {
    const el = await make({}, '<k-text-control name="n" required></k-text-control>');
    const c = control(el);
    const seen = heard(c);

    await fire(el, c, "focusout");
    await type(el, c, "x");
    await fire(el, c, "focusout");

    // Blur finds it empty, the keystroke finds it fixed (a message was showing), and blur checks it again.
    expect(seen.events).toEqual([
        { valid: false, messages: ["This field is required."] },
        { valid: true, messages: [] },
        { valid: true, messages: [] },
    ]);
    expect(seen.invalids()).toBe(0);
});

test("a select's search box is named in the language of the page", async () => {
    const el = await make(
        { label: "Region" },
        '<k-select-control searchable name="r"><option value="eu">Europe</option></k-select-control>',
    );
    const select = el.querySelector("k-select-control")!;
    const search = select.shadowRoot!.querySelector("k-text-control")!;
    await search.updateComplete;
    try {
        document.documentElement.lang = "fr";
        await Bun.sleep(0);
        await select.updateComplete;
        await Bun.sleep(0);

        expect(inner(search).getAttribute("aria-label")).toBe("Rechercher");
    } finally {
        document.documentElement.removeAttribute("lang");
    }
});

function seamless(c: Element) {
    return (c as unknown as { states: Set<string> }).states.has("seamless");
}

test("a seamless field shows no label, description or messages, and its controls look like text", async () => {
    const el = await make({ label: "Title", description: "Shown above", variant: "seamless", error: "Taken" });

    expect(el.shadowRoot!.querySelector('[part="label"]')).toBeNull();
    expect(part(el, "description").hidden).toBe(true);
    expect(part(el, "error").hidden).toBe(true);
    expect(seamless(control(el))).toBe(true);
});

test("a seamless field still names and describes its controls", async () => {
    const el = await make({ label: "Title", description: "Shown above", variant: "seamless" });

    expect(inner(control(el)).getAttribute("aria-label")).toBe("Title");
    expect(inner(control(el)).getAttribute("aria-description")).toBe("Shown above");
});

test("a control is seamless while its field is, and a textarea too", async () => {
    const el = await make({}, "<k-text-control></k-text-control><k-textarea-control></k-textarea-control>");
    const [text, area] = [el.querySelector("k-text-control")!, el.querySelector("k-textarea-control")!];
    expect(seamless(text)).toBe(false);

    el.variant = "seamless";
    await el.updateComplete;
    await Bun.sleep(0);
    expect(seamless(text)).toBe(true);
    expect(seamless(area)).toBe(true);

    el.variant = "default";
    await el.updateComplete;
    await Bun.sleep(0);
    expect(seamless(text)).toBe(false);
});

test("the text input inside a composite is seamless with the field around the composite", async () => {
    const el = await make({ variant: "seamless" }, "<k-number-control></k-number-control>");
    const text = el.querySelector("k-number-control")!.shadowRoot!.querySelector("k-text-control")!;
    await text.updateComplete;
    await Bun.sleep(0);

    expect(seamless(text)).toBe(true);
});

test("a select's search box isn't seamless inside a seamless field", async () => {
    const el = await make(
        { variant: "seamless" },
        '<k-select-control searchable name="r"><option value="eu">Europe</option></k-select-control>',
    );
    const select = el.querySelector("k-select-control")!;
    await select.updateComplete;
    const search = select.shadowRoot!.querySelector("k-text-control")!;
    await search.updateComplete;
    await Bun.sleep(0);

    expect(seamless(search)).toBe(false);
});

test("a field answers only for the controls no nearer field claims", async () => {
    const outer = await make(
        { label: "Group" },
        `<k-text-control name="own" error="Own problem"></k-text-control>
         <div><k-field id="inner" label="Inner"><k-text-control name="nested" error="Nested problem"></k-text-control></k-field></div>`,
    );
    const inside = outer.querySelector<KField>("#inner")!;
    for (const c of outer.querySelectorAll<KTextControl>("k-text-control")) await c.updateComplete;
    await inside.updateComplete;
    await outer.updateComplete;

    expect(lines(outer)).toEqual(["Own problem"]);
    expect(lines(inside)).toEqual(["Nested problem"]);
});

test("clicking a field's label focuses its own first control, not one in a nested field", async () => {
    const outer = await make(
        { label: "Group" },
        `<k-field label="Inner"><k-text-control name="nested"></k-text-control></k-field>
         <k-text-control name="own"></k-text-control>`,
    );
    const focused: string[] = [];
    for (const c of outer.querySelectorAll<KTextControl>("k-text-control"))
        c.focus = () => focused.push(c.getAttribute("name") ?? "");
    part(outer, "label").click();

    expect(focused).toEqual(["own"]);
});

test("a control that stopped reporting while outside the field is picked up again when it returns", async () => {
    const el = await make({}, '<k-text-control name="a" error="Taken"></k-text-control>');
    const c = control(el);
    await c.updateComplete;
    await el.updateComplete;
    expect(shown(el)).toBe("Taken");

    c.remove();
    c.error = "";
    await c.updateComplete;
    el.append(c);
    el.shadowRoot!.querySelector("slot:not([name])")!.dispatchEvent(new Event("slotchange"));
    await el.updateComplete;

    expect(shown(el)).toBe("");
});

// A control with nothing to it but a note, which a test sets by hand.
class NoteProbe extends KallistoFormControl {
    text = "";
    markup: TemplateResult | null = null;
    protected get anchorElement() {
        return null;
    }
    protected check() {
        return [];
    }
    protected get formValue() {
        return null;
    }
    protected resetValue() {}
    protected renderControl() {
        return html``;
    }
    protected override getNote() {
        if (!this.text) return null;
        return this.markup ? { key: this.text, template: this.markup } : this.text;
    }
    // With markup, the text is its key.
    async say(text: string, markup: TemplateResult | null = null) {
        this.text = text;
        this.markup = markup;
        this.requestUpdate();
        await this.updateComplete;
    }
}
customElements.define("k-note-probe", NoteProbe);

function probes(el: KField) {
    return [...el.querySelectorAll<NoteProbe>("k-note-probe")];
}
function note(el: KField) {
    const p = part(el, "note");
    return p.hidden ? "" : (p.textContent ?? "");
}
async function slotChanged(el: KField) {
    el.shadowRoot!.querySelector("slot:not([name])")!.dispatchEvent(new Event("slotchange"));
    await el.updateComplete;
}

test("shows what a control says about its value, with an error under it", async () => {
    const el = await make({}, '<k-note-probe name="a"></k-note-probe><k-text-control name="b"></k-text-control>');
    expect(note(el)).toBe("");

    await probes(el)[0]!.say("Every 5 minutes");
    await el.updateComplete;
    expect(note(el)).toBe("Every 5 minutes");

    el.setAttribute("error", "Nope");
    await el.updateComplete;
    expect(note(el)).toBe("Every 5 minutes");
    expect(part(el, "error").hidden).toBe(false);
});

test("shows a note's markup", async () => {
    const el = await make({}, '<k-note-probe name="a"></k-note-probe>');

    await probes(el)[0]!.say("one", html`Every 5 minutes<b part="extra">Mon, 1 Jan</b>`);
    await el.updateComplete;
    expect(part(el, "extra").textContent).toBe("Mon, 1 Jan");

    await probes(el)[0]!.say("two", html`Every 5 minutes`);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[part="extra"]')).toBeNull();
});

test("a control tells its field again when a note's key changes, not when only its template does", async () => {
    const el = await make({}, '<k-note-probe name="a"></k-note-probe>');
    const heard: string[] = [];
    el.addEventListener("k:control:note", (e) =>
        heard.push(((e as KControlNoteEvent).detail.note as { key: string }).key),
    );

    await probes(el)[0]!.say("one", html`first`);
    await probes(el)[0]!.say("one", html`second`);
    await probes(el)[0]!.say("two", html`second`);
    expect(heard).toEqual(["one", "two"]);
});

test("shows the latest note from any control, and an empty one clears it", async () => {
    const el = await make({}, '<k-note-probe name="a"></k-note-probe><k-note-probe name="b"></k-note-probe>');
    const [a, b] = probes(el);

    await a!.say("from a");
    await b!.say("from b");
    await el.updateComplete;
    expect(note(el)).toBe("from b");

    await a!.say("from a again");
    await el.updateComplete;
    expect(note(el)).toBe("from a again");

    await a!.say("");
    await el.updateComplete;
    expect(note(el)).toBe("");
});

test("says nothing when no control has said anything", async () => {
    const el = await make({}, '<k-note-probe name="a"></k-note-probe><k-note-probe name="b"></k-note-probe>');

    expect(part(el, "note").hidden).toBe(true);
});

test("picks up a note said before the field was listening, from the last control that has one", async () => {
    const first = document.createElement("k-note-probe") as NoteProbe;
    const second = document.createElement("k-note-probe") as NoteProbe;
    first.text = "first";
    second.text = "second";
    document.body.append(first, second);
    await Promise.all([first.updateComplete, second.updateComplete]);

    const el = document.createElement("k-field") as KField;
    el.append(first, second);
    document.body.append(el);
    await el.updateComplete;

    expect(note(el)).toBe("second");
});

test("a field that is defined after its controls reads the note they said before it was listening", async () => {
    document.body.innerHTML = '<k-field-late><k-note-probe name="a"></k-note-probe></k-field-late>';
    const probe = document.querySelector("k-note-probe") as NoteProbe;
    await probe.say("said early");

    customElements.define("k-field-late", class extends (customElements.get("k-field")!) {});
    const el = document.querySelector("k-field-late") as KField;
    await el.updateComplete;

    expect(note(el)).toBe("said early");
});

test("a control that moves into a field says its note again", async () => {
    const el = await make({}, "");
    const c = document.createElement("k-note-probe") as NoteProbe;
    document.body.append(c);
    await c.say("moved in");
    expect(note(el)).toBe("");

    c.remove();
    el.append(c);
    await el.updateComplete;
    expect(note(el)).toBe("moved in");
});

test("the note goes with the control that said it", async () => {
    const el = await make({}, '<k-note-probe name="a"></k-note-probe><k-note-probe name="b"></k-note-probe>');
    const [a, b] = probes(el);
    await a!.say("from a");
    await b!.say("from b");
    await el.updateComplete;
    expect(note(el)).toBe("from b");

    a!.remove();
    await slotChanged(el);
    expect(note(el)).toBe("from b");

    b!.remove();
    await slotChanged(el);
    expect(note(el)).toBe("");
});

test("a seamless field shows no note", async () => {
    const el = await make({ variant: "seamless" }, '<k-note-probe name="a"></k-note-probe>');
    await probes(el)[0]!.say("hidden");
    await el.updateComplete;

    expect(part(el, "note").hidden).toBe(true);
});
