import { afterEach, expect, test } from "bun:test";
import "../../src/components/file-control/file-control.ts";
import type { KFileControl } from "../../src/components/file-control/file-control.ts";
import { registerTranslation } from "../../src/core/i18n/index.ts";

afterEach(() => {
    document.body.innerHTML = "";
});

async function make(attrs: Record<string, string> = {}) {
    const el = document.createElement("k-file-control") as KFileControl;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.body.append(el);
    await el.updateComplete;
    return el;
}

function name(el: KFileControl) {
    return el.shadowRoot!.querySelector(".name")!.textContent;
}

test("shows the placeholder until a file is chosen, then its name", async () => {
    const el = await make({ placeholder: "Pick one" });
    expect(name(el)).toBe("Pick one");

    el.file = new File(["x"], "a.txt");
    await el.updateComplete;
    expect(name(el)).toBe("a.txt");
    expect((el as unknown as { formValue: unknown }).formValue).toBe(el.file);
});

test("a native file input's shape: type, files, and an entry with no name when nothing is chosen", async () => {
    const el = await make();
    function formValue() {
        return (el as unknown as { formValue: File }).formValue;
    }

    expect(el.type).toBe("file");
    expect([...el.files]).toEqual([]);
    expect(formValue()).toBeInstanceOf(File);
    expect([formValue().name, formValue().size]).toEqual(["", 0]);

    el.file = new File(["x"], "a.txt");
    await el.updateComplete;
    expect([...el.files]).toEqual([el.file]);
    expect(formValue()).toBe(el.file);
});

test("passes accept to the input, and reset clears the file", async () => {
    const el = await make({ accept: ".txt" });
    expect(el.shadowRoot!.querySelector("input")!.getAttribute("accept")).toBe(".txt");

    el.file = new File(["x"], "a.txt");
    el.formResetCallback();
    await el.updateComplete;
    expect(el.file).toBeNull();
});

test("previews image files only when preview is set", async () => {
    function img(el: KFileControl) {
        return el.shadowRoot!.querySelector(".preview");
    }
    const el = await make();
    el.file = new File(["x"], "a.png", { type: "image/png" });
    await el.updateComplete;
    expect(img(el)).toBeNull();

    el.preview = true;
    await el.updateComplete;
    expect(img(el)).not.toBeNull();

    el.file = new File(["x"], "a.txt", { type: "text/plain" });
    await el.updateComplete;
    expect(img(el)).toBeNull();
});

test("the default placeholder follows the language of the page", async () => {
    registerTranslation("fq", { filePlaceholder: "Choisir" });
    const el = await make();
    expect(name(el)).toBe("Choose a file...");

    document.documentElement.lang = "fq";
    await new Promise((resolve) => setTimeout(resolve));
    await el.updateComplete;
    expect(name(el)).toBe("Choisir");

    document.documentElement.removeAttribute("lang");
});
