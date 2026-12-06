import { afterEach, expect, test } from "bun:test";
import "../../src/components/checkbox-control/checkbox-control.ts";
import "../../src/components/file-control/file-control.ts";
import "../../src/components/number-control/number-control.ts";
import "../../src/components/select-control/select-control.ts";
import "../../src/components/text-control/text-control.ts";
import "../../src/components/textarea-control/textarea-control.ts";
import type { KCheckboxControl } from "../../src/components/checkbox-control/checkbox-control.ts";
import type { KFileControl } from "../../src/components/file-control/file-control.ts";
import type { KNumberControl } from "../../src/components/number-control/number-control.ts";
import type { KSelectControl } from "../../src/components/select-control/select-control.ts";
import type { KTextControl } from "../../src/components/text-control/text-control.ts";
import type { KTextareaControl } from "../../src/components/textarea-control/textarea-control.ts";
import { registerTranslation } from "../../src/core/i18n/index.ts";

afterEach(() => {
    document.body.innerHTML = "";
    document.documentElement.removeAttribute("lang");
});

async function make<T extends HTMLElement & { updateComplete: Promise<unknown> }>(
    tag: string,
    attrs: Record<string, string> = {},
    html = "",
) {
    const el = document.createElement(tag) as T;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.innerHTML = html;
    document.body.append(el);
    await el.updateComplete;
    return el;
}

type Validating = HTMLElement & {
    updateComplete: Promise<unknown>;
    problems: { flag: string; message: string }[];
    reportValidity(): boolean;
    error: string;
};

test("k-text-control reports its own rules, with the flag and the message", async () => {
    const el = await make<KTextControl & Validating>("k-text-control", { required: "", type: "email" });
    expect(el.problems[0]?.message ?? "").toBe("This field is required.");

    el.value = "nope";
    await el.updateComplete;
    expect(el.problems[0]?.message ?? "").toBe("Enter a valid email address.");

    el.value = "a@b.co";
    await el.updateComplete;
    expect(el.problems[0]?.message ?? "").toBe("");
});

test("every problem sets its flag, and problems lists them with their messages, most important first", async () => {
    const el = await make<KTextControl & Validating>("k-text-control", {
        type: "email",
        pattern: "[0-9]+",
        minlength: "5",
    });
    el.value = "a";
    await el.updateComplete;

    expect(el.problems[0]?.message ?? "").toBe("Enter a valid email address.");
    expect(el.problems.map((p) => p.message)).toEqual([
        "Enter a valid email address.",
        "Doesn't match the required format.",
        "Must be at least 5 characters.",
    ]);
});

test("an error from outside comes first and is a custom error", async () => {
    const el = await make<KTextControl & Validating>("k-text-control", { required: "" });
    el.error = "Taken";
    await el.updateComplete;

    expect(el.problems.map((p) => p.message)).toEqual(["Taken", "This field is required."]);

    el.error = "";
    await el.updateComplete;
    expect(el.problems.map((p) => p.message)).toEqual(["This field is required."]);
});

test("an error set before the first render is kept and used then", async () => {
    const el = document.createElement("k-text-control") as KTextControl & Validating;
    el.error = "Early";
    document.body.append(el);
    await el.updateComplete;

    expect(el.problems[0]?.message ?? "").toBe("Early");
});

test("k-textarea-control has the text rules without a type", async () => {
    const el = await make<KTextareaControl & Validating>("k-textarea-control", { required: "", maxlength: "3" });

    el.value = "abcd";
    await el.updateComplete;
    expect(el.problems[0]?.message ?? "").toBe("Must be at most 3 characters.");
});

test("k-checkbox-control, k-file-control and k-select-control want a choice when required", async () => {
    const box = await make<KCheckboxControl & Validating>("k-checkbox-control", { required: "" });
    expect(box.problems[0]?.message ?? "").toBe("This box must be checked.");

    const file = await make<KFileControl & Validating>("k-file-control", { required: "" });
    expect(file.problems[0]?.message ?? "").toBe("A file is required.");

    const select = await make<KSelectControl & Validating>(
        "k-select-control",
        { required: "" },
        '<option value="a">A</option><option value="b">B</option>',
    );
    expect(select.problems[0]?.message ?? "").toBe("An option is required.");
});

test("none of them need an input to carry their validity", async () => {
    const select = await make<KSelectControl & Validating>(
        "k-select-control",
        { required: "" },
        '<option value="a">A</option>',
    );

    expect(select.shadowRoot!.querySelector(".proxy")).toBeNull();
});

test("registering messages for the page's language changes a control's message at once", async () => {
    const el = await make<KTextControl & Validating>("k-text-control", { required: "" });
    document.documentElement.lang = "qq";
    expect(el.problems[0]?.message ?? "").toBe("This field is required.");

    registerTranslation("qq", { valueMissing: "Bitte ausfüllen" });
    expect(el.problems[0]?.message ?? "").toBe("Bitte ausfüllen");
    expect(el.problems.map((p) => p.message)).toEqual(["Bitte ausfüllen"]);
});

test("a control that left the page stops listening for messages", async () => {
    const el = await make<KTextControl & Validating>("k-text-control", { required: "" });
    el.remove();
    document.documentElement.lang = "rr";
    registerTranslation("rr", { valueMissing: "changed" });

    expect(el.problems[0]?.message ?? "").toBe("This field is required.");
});

test("what k-number-control asks for is translated whole, and bytes and si-bytes share a message", async () => {
    const el = await make<KNumberControl & Validating>("k-number-control", { type: "si-bytes", value: "zzz" });
    expect(el.problems[0]?.message ?? "").toBe("Enter a size (12G)");

    document.documentElement.lang = "ss";
    registerTranslation("ss", { enterBytes: "Gib eine Größe an, z. B. 12G" });
    expect(el.problems[0]?.message ?? "").toBe("Gib eine Größe an, z. B. 12G");
});

test("reportValidity reflects a change made in the same tick", async () => {
    const el = await make<KTextControl & Validating>("k-text-control");
    expect(el.reportValidity()).toBe(true);

    el.required = true;
    expect(el.reportValidity()).toBe(false);
});
