import { afterEach, expect, test } from "bun:test";
import "../../src/components/copy-button/copy-button.ts";
import type { KCopyButton } from "../../src/components/copy-button/copy-button.ts";
import { registerTranslation } from "../../src/core/i18n/index.ts";

const clipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
afterEach(() => {
    if (clipboard) Object.defineProperty(navigator, "clipboard", clipboard);
    else Reflect.deleteProperty(navigator, "clipboard");
});

function stubClipboard(writeText: (text: string) => Promise<void>) {
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
}

async function make(attrs: Record<string, string> = {}) {
    const el = document.createElement("k-copy-button") as KCopyButton;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.body.append(el);
    await el.updateComplete;
    return el;
}

function inner(el: KCopyButton) {
    return el.shadowRoot!.querySelector("k-icon-button")!;
}
function iconName(el: KCopyButton) {
    return inner(el).getAttribute("icon");
}

test("shows a copy icon and a label", async () => {
    const el = await make();

    expect(iconName(el)).toBe("copy");
    expect(inner(el).getAttribute("label")).toBe("Copy");
});

test("label sets the accessible name", async () => {
    const el = await make({ label: "Copy command" });

    expect(inner(el).getAttribute("label")).toBe("Copy command");
});

test("the name and the status are in the language of the page", async () => {
    registerTranslation("cq", { copyButtonLabel: "Copier", copyButtonCopied: "Copié" });
    stubClipboard(async () => {});
    const el = await make({ text: "x" });
    el.style.setProperty("--_copy-button-copied-duration", "1s");
    expect(inner(el).getAttribute("label")).toBe("Copy");
    try {
        document.documentElement.lang = "cq";
        await new Promise((resolve) => setTimeout(resolve));
        await el.updateComplete;
        expect(inner(el).getAttribute("label")).toBe("Copier");

        inner(el).click();
        await new Promise((resolve) => setTimeout(resolve));
        await el.updateComplete;
        expect(el.shadowRoot!.querySelector(".status")!.textContent).toBe("Copié");
    } finally {
        document.documentElement.removeAttribute("lang");
    }
});

test("click copies the text and shows a check", async () => {
    let copied = "";
    stubClipboard(async (text) => {
        copied = text;
    });
    const el = await make({ text: "npm i kallisto" });
    el.style.setProperty("--_copy-button-copied-duration", "1s");
    inner(el).click();
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;

    expect(copied).toBe("npm i kallisto");
    expect(el.hasAttribute("copied")).toBe(true);
    expect(iconName(el)).toBe("check");
    expect(el.shadowRoot!.querySelector(".status")!.textContent).toBe("Copied");
});

test("the check goes away after the duration set on the element", async () => {
    stubClipboard(async () => {});
    const el = await make({ text: "x" });
    el.style.setProperty("--_copy-button-copied-duration", "30ms");
    inner(el).click();
    await new Promise((r) => setTimeout(r, 5));
    await el.updateComplete;
    expect(el.hasAttribute("copied")).toBe(true);
    await new Promise((r) => setTimeout(r, 80));
    await el.updateComplete;

    expect(el.hasAttribute("copied")).toBe(false);
    expect(iconName(el)).toBe("copy");
});

test("a failed copy changes nothing", async () => {
    stubClipboard(async () => {
        throw new Error("denied");
    });
    const el = await make({ text: "x" });
    inner(el).click();
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;

    expect(el.hasAttribute("copied")).toBe(false);
});
