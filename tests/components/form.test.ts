import { afterEach, expect, test } from "bun:test";
import "../../src/components/field/field.ts";
import "../../src/components/form/form.ts";
import "../../src/components/text-control/text-control.ts";
import type { KForm } from "../../src/components/form/form.ts";

afterEach(() => {
    document.body.innerHTML = "";
});

// happy-dom's `form.elements` leaves out custom elements, which a browser lists.
async function make(html: string) {
    const el = document.createElement("k-form") as KForm;
    el.innerHTML = `<form>${html}</form>`;
    document.body.append(el);
    const form = el.querySelector("form")!;
    const controls = [...form.querySelectorAll<HTMLElement>("k-text-control, input")];
    Object.defineProperty(form, "elements", { value: controls });
    await Promise.all(controls.map((c) => (c as { updateComplete?: Promise<unknown> }).updateComplete));
    return { el, controls };
}

// Focus waits for the next frame, so a control that isn't rendered yet can take it.
function nextFrame() {
    return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}
function invalid(c: Element) {
    return c.dispatchEvent(new Event("invalid", { cancelable: true }));
}
function spy(controls: HTMLElement[]) {
    const focused: string[] = [];
    for (const c of controls) c.focus = () => focused.push(c.getAttribute("name") ?? "");
    return focused;
}

test("a submit focuses the first invalid control, across fields", async () => {
    const { controls } = await make(`
        <k-field label="A"><k-text-control name="a" required></k-text-control></k-field>
        <k-field label="B"><k-text-control name="b" required></k-text-control></k-field>`);
    const focused = spy(controls);
    // The browser fires them in tree order.
    for (const c of controls) invalid(c);

    await nextFrame();
    expect(focused).toEqual(["a"]);
});

test("it skips a control that is valid", async () => {
    const { controls } = await make(`
        <k-text-control name="a" value="x" required></k-text-control>
        <k-text-control name="b" required></k-text-control>`);
    const focused = spy(controls);
    for (const c of controls) invalid(c);

    await nextFrame();
    expect(focused).toEqual(["b"]);
});

test("a native control is not counted: the first invalid Kallisto control is focused", async () => {
    const { controls } = await make(`<input name="a" required><k-text-control name="b" required></k-text-control>`);
    const focused = spy(controls);
    for (const c of controls) invalid(c);

    await nextFrame();
    expect(focused).toEqual(["b"]);
});

test("a field's own checks don't fire invalid, so blurring never moves focus", async () => {
    const { el, controls } = await make(`
        <k-field label="A"><k-text-control name="a" required></k-text-control></k-field>
        <k-field label="B"><k-text-control name="b" required></k-text-control></k-field>`);
    const focused = spy(controls);
    const b = controls[1]!;
    b.dispatchEvent(new FocusEvent("focusout", { bubbles: true, composed: true }));
    await Bun.sleep(0);
    await nextFrame();

    expect(focused).toEqual([]);
    expect(el.querySelector("k-field:last-child")).not.toBeNull();
});

// happy-dom's FormData reads a native file input's `files`, so one stands in for a control that submits a file.
async function makeWithFile(attrs = "") {
    const { el } = await make(`<input type="file" name="doc"><k-text-control name="a"></k-text-control>`);
    const form = el.querySelector("form")!;
    if (attrs) for (const [k, v] of Object.entries(JSON.parse(attrs))) form.setAttribute(k, v as string);
    Object.defineProperty(form.querySelector("input")!, "files", { value: [new File(["x"], "a.txt")] });
    return form;
}
function submit(form: HTMLFormElement, submitter?: HTMLElement) {
    const e = new Event("submit", { bubbles: true, cancelable: true });
    if (submitter) Object.defineProperty(e, "submitter", { value: submitter });
    form.dispatchEvent(e);
}

test("a form that holds a file is sent as multipart/form-data", async () => {
    const form = await makeWithFile();
    expect(form.hasAttribute("enctype")).toBe(false);

    submit(form);
    expect(form.getAttribute("enctype")).toBe("multipart/form-data");
});

test("a form with only text is left alone", async () => {
    const { el } = await make(`<k-text-control name="a"></k-text-control>`);
    const form = el.querySelector("form")!;

    submit(form);
    expect(form.hasAttribute("enctype")).toBe(false);
});

test("an enctype the form or its submitter has is kept", async () => {
    const own = await makeWithFile('{"enctype": "text/plain"}');
    submit(own);
    expect(own.getAttribute("enctype")).toBe("text/plain");

    document.body.innerHTML = "";
    const form = await makeWithFile();
    const button = document.createElement("button");
    button.setAttribute("formenctype", "text/plain");
    submit(form, button);
    expect(form.hasAttribute("enctype")).toBe(false);
});

test("a file added after the first render is noticed on the next submit", async () => {
    const { el } = await make(`<k-text-control name="a"></k-text-control>`);
    const form = el.querySelector("form")!;
    submit(form);
    expect(form.hasAttribute("enctype")).toBe(false);

    const input = document.createElement("input");
    input.type = "file";
    input.name = "doc";
    Object.defineProperty(input, "files", { value: [new File(["x"], "a.txt")] });
    form.append(input);
    submit(form);
    expect(form.getAttribute("enctype")).toBe("multipart/form-data");
});
