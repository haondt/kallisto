import { expect, test } from "bun:test";
import "../../src/components/card/card.ts";
import type { KCard } from "../../src/components/card/card.ts";

async function make(attrs: Record<string, string> = {}, html = "content") {
    const el = document.createElement("k-card") as KCard;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.innerHTML = html;
    document.body.append(el);
    await el.updateComplete;
    return el;
}

function section(el: KCard) {
    return el.shadowRoot!.querySelector("k-section")!;
}

test("defaults to the outline variant", async () => {
    const el = await make();

    expect(el.getAttribute("variant")).toBe("outline");
    expect(el.hasAttribute("color")).toBe(false);
});

test("renders a card frame", async () => {
    const el = await make();

    expect(el.shadowRoot!.querySelector("k-lite-frame")!.getAttribute("template")).toBe("card");
});

test("passes the label and color to the section", async () => {
    const el = await make({ label: "Title", color: "primary" });

    expect(section(el).getAttribute("label")).toBe("Title");
    expect(section(el).getAttribute("color")).toBe("primary");
});

test("does not color the section for the default color", async () => {
    const el = await make({ label: "Title", color: "default" });

    expect(section(el).hasAttribute("color")).toBe(false);
});

test("fills the label slot with a slotted label", async () => {
    const el = await make({}, `<span slot="label">Custom</span>content`);

    expect(section(el).querySelector('slot[name="label"]')).not.toBeNull();
});

test("has no label slot without a slotted label", async () => {
    const el = await make({ label: "Title" });

    expect(section(el).querySelector('slot[name="label"]')).toBeNull();
});

test("a slotted label added later is picked up", async () => {
    const el = await make();
    const label = document.createElement("span");
    label.slot = "label";
    el.append(label);
    await new Promise((resolve) => setTimeout(resolve));
    await el.updateComplete;

    expect(section(el).querySelector('slot[name="label"]')).not.toBeNull();
});

test.each([
    ["info", "text", "info", "Info"],
    ["attention", "accent", "circle-exclamation-point", "Attention"],
    ["success", "success", "circle-check", "Success"],
    ["important", "primary", "square-exclamation-point", "Important"],
    ["warning", "warning", "triangle-alert", "Warning"],
    ["danger", "danger", "octagon-alert", "Danger"],
    ["secret", "secret", "gem", "Secret"],
] as const)(
    "the %s template colors the section and labels it with an icon and text",
    async (template, color, icon, text) => {
        const el = await make({ template });
        const label = section(el).querySelector(".template-label")!;

        expect(section(el).getAttribute("color")).toBe(color);
        expect(label.querySelector("k-icon")!.getAttribute("name")).toBe(icon);
        expect(label.textContent).toBe(text);
    },
);

test("a color overrides the template's", async () => {
    const el = await make({ template: "warning", color: "primary" });

    expect(section(el).getAttribute("color")).toBe("primary");
});

test("a label overrides the template's", async () => {
    const el = await make({ template: "warning", label: "Heads up" });

    expect(section(el).querySelector(".template-label")).toBeNull();
    expect(section(el).getAttribute("label")).toBe("Heads up");
});

test("sets the frame's color from the color, or the template's", async () => {
    const colored = await make({ color: "primary" });
    const templated = await make({ template: "danger" });
    const neutral = await make();
    function frame(el: KCard) {
        return el.shadowRoot!.querySelector<HTMLElement>("k-lite-frame")!;
    }

    expect(frame(colored).style.getPropertyValue("--_card-color")).toBe("var(--k-color-primary)");
    expect(frame(templated).style.getPropertyValue("--_card-color")).toBe("var(--k-color-danger)");
    expect(frame(neutral).style.getPropertyValue("--_card-color")).toBe("");
});
