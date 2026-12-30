import { expect, test } from "bun:test";
import "../../src/components/section/section.ts";
import type { KSection } from "../../src/components/section/section.ts";

async function make(attrs: Record<string, string> = {}) {
    const el = document.createElement("k-section") as KSection;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.body.append(el);
    await el.updateComplete;
    return el;
}

function content(el: KSection) {
    return el.shadowRoot!.querySelector<HTMLElement>("k-lite-frame")!;
}

test("renders its content in a frame", async () => {
    const el = await make();

    expect(content(el).getAttribute("part")).toBe("content");
});

test("gives the content the device it acts as", async () => {
    const el = await make({ device: "mobile" });

    expect(content(el).getAttribute("device")).toBe("mobile");
});

test("passes the frame attributes on to the content", async () => {
    const el = await make({ flex: "column", gap: "card" });

    expect(content(el).getAttribute("flex")).toBe("column");
    expect(content(el).getAttribute("gap")).toBe("card");
});

test("does not pass on other attributes", async () => {
    const el = await make({ padding: "card", label: "x" });

    expect(content(el).hasAttribute("padding")).toBe(false);
});

test("follows changes to the frame attributes", async () => {
    const el = await make({ flex: "column" });

    el.setAttribute("flex", "row");
    await Promise.resolve();
    expect(content(el).getAttribute("flex")).toBe("row");

    el.removeAttribute("flex");
    await Promise.resolve();
    expect(content(el).hasAttribute("flex")).toBe(false);
});

test("hides the content when collapsed", async () => {
    const el = await make({ collapsible: "" });
    el.textContent = "Content";
    await Promise.resolve();
    await el.updateComplete;
    expect(content(el).hidden).toBe(false);

    el.collapsed = true;
    await el.updateComplete;
    expect(content(el).hidden).toBe(true);
});

function anchor(el: KSection) {
    return el.shadowRoot!.querySelector<HTMLAnchorElement>("a[part=anchor]");
}

test("has no link without the link attribute, even with an id", async () => {
    const el = await make({ id: "intro", label: "Intro" });

    expect(anchor(el)).toBeNull();
});

test("links to its id when it has the link attribute", async () => {
    const el = await make({ id: "intro", label: "Intro", link: "" });

    expect(anchor(el)!.getAttribute("href")).toBe("#intro");
    expect(anchor(el)!.querySelector("k-icon")!.getAttribute("name")).toBe("hash");
});

test("makes an id from the label when linked without one", async () => {
    const el = await make({ label: "Color and message", link: "" });

    expect(el.id).toBe("color-and-message");
    expect(anchor(el)!.getAttribute("href")).toBe("#color-and-message");
});

test("makes an id from the text of the label slot", async () => {
    const el = document.createElement("k-section") as KSection;
    el.setAttribute("link", "");
    el.innerHTML = `<span slot="label"><k-icon name="info"></k-icon> Fancy <b>Details</b></span>`;
    document.body.append(el);
    await el.updateComplete;

    expect(el.id).toBe("fancy-details");
});

test("keeps an id set on the section as it is", async () => {
    const el = await make({ id: "My_Intro", label: "Something else", link: "" });

    expect(el.id).toBe("My_Intro");
    expect(anchor(el)!.getAttribute("href")).toBe("#My_Intro");
});

test("makes a new id when the label changes", async () => {
    const el = await make({ label: "First", link: "" });

    el.label = "Second";
    await el.updateComplete;
    expect(el.id).toBe("second");
});

test("makes an id again when the id set on the section is removed", async () => {
    const el = await make({ id: "intro", label: "Intro text", link: "" });

    el.removeAttribute("id");
    await new Promise((resolve) => setTimeout(resolve));
    await el.updateComplete;
    expect(el.id).toBe("intro-text");
});

test("links to # with no id and no label", async () => {
    const el = await make({ link: "" });

    expect(el.hasAttribute("id")).toBe(false);
    expect(anchor(el)!.getAttribute("href")).toBe("#");
});

test("follows changes to its id", async () => {
    const el = await make({ id: "intro", label: "Intro", link: "" });

    el.id = "overview";
    await new Promise((resolve) => setTimeout(resolve));
    await el.updateComplete;
    expect(anchor(el)!.getAttribute("href")).toBe("#overview");
});

test("does not collapse when the link is clicked", async () => {
    const el = await make({ id: "intro", label: "Intro", link: "", collapsible: "" });

    anchor(el)!.click();
    await el.updateComplete;
    expect(el.collapsed).toBe(false);
});

async function nest(...attrs: Record<string, string>[]) {
    const sections = attrs.map((a) => {
        const el = document.createElement("k-section") as KSection;
        for (const [k, v] of Object.entries(a)) el.setAttribute(k, v);
        return el;
    });
    sections.reduce((parent, child) => {
        parent.append(child);
        return child;
    });
    document.body.append(sections[0]!);
    await Promise.all(sections.map((el) => el.updateComplete));
    await Promise.all(sections.map((el) => el.updateComplete));
    return sections;
}

test("link:path makes an id from the labels of the sections it is inside", async () => {
    const [, , inner] = await nest(
        { label: "Usage" },
        { label: "Color and message" },
        { label: "Dark mode", "link:path": "" },
    );

    expect(inner!.id).toBe("usage_color-and-message_dark-mode");
    expect(anchor(inner!)!.getAttribute("href")).toBe("#usage_color-and-message_dark-mode");
});

test("link:path counts an id set on a section it is inside, in place of its label", async () => {
    const [, , inner] = await nest(
        { label: "Usage", id: "use" },
        { label: "Middle" },
        { label: "Inner", "link:path": "" },
    );

    expect(inner!.id).toBe("use_middle_inner");
});

test("link:path skips a section with no label and no id", async () => {
    const [, , inner] = await nest({ label: "Usage" }, {}, { label: "Inner", "link:path": "" });

    expect(inner!.id).toBe("usage_inner");
});

test("link:path makes a new id when the label of a section it is inside changes", async () => {
    const [outer, inner] = await nest({ label: "Usage" }, { label: "Inner", "link:path": "" });

    outer!.label = "Examples";
    await outer!.updateComplete;
    await inner!.updateComplete;
    expect(inner!.id).toBe("examples_inner");
});

test("link:path keeps an id set on the section", async () => {
    const [, inner] = await nest({ label: "Usage" }, { label: "Inner", id: "mine", "link:path": "" });

    expect(inner!.id).toBe("mine");
});

test("link only uses the section's own label", async () => {
    const [, inner] = await nest({ label: "Usage" }, { label: "Inner", link: "" });

    expect(inner!.id).toBe("inner");
});

async function goToHash(hash: string) {
    location.hash = hash;
    await new Promise((resolve) => setTimeout(resolve));
}

test("a hash that points into a collapsed section expands it", async () => {
    const [, inner] = await nest(
        { label: "Outer", collapsible: "", collapsed: "" },
        { label: "Inner", id: "deep-target" },
    );

    await goToHash("#deep-target");
    expect(inner!.parentElement).toBeTruthy();
    const outer = inner!.parentElement as KSection;
    expect(outer.collapsed).toBe(false);
});

test("a hash that points at a collapsed section expands it", async () => {
    const el = await make({ label: "Details", id: "details", collapsible: "", collapsed: "" });

    await goToHash("#details");
    expect(el.collapsed).toBe(false);
});

test("a hash that points into nested collapsed sections expands each of them", async () => {
    const [outer, middle] = await nest(
        { label: "A", collapsible: "", collapsed: "" },
        { label: "B", collapsible: "", collapsed: "" },
        { label: "C", id: "innermost" },
    );

    await goToHash("#innermost");
    expect(outer!.collapsed).toBe(false);
    expect(middle!.collapsed).toBe(false);
});

test("a hash elsewhere leaves a collapsed section alone", async () => {
    const el = await make({ label: "Details", id: "details2", collapsible: "", collapsed: "" });

    await goToHash("#somewhere-else");
    expect(el.collapsed).toBe(true);
});

test("expanding for a hash fires the toggle events, and cancelling the request keeps it collapsed", async () => {
    const el = await make({ label: "Details", id: "details3", collapsible: "", collapsed: "" });
    await new Promise((resolve) => setTimeout(resolve));
    const states: string[] = [];
    el.addEventListener("k:before:toggle", (e) => {
        states.push((e as CustomEvent).detail.state);
        e.preventDefault();
    });

    await goToHash("#details3");
    expect(states).toEqual(["on"]);
    expect(el.collapsed).toBe(true);
});

test("a passive section does not expand for a hash", async () => {
    const el = await make({ label: "Details", id: "details4", collapsible: "", collapsed: "", "data-k-passive": "" });

    await goToHash("#details4");
    expect(el.collapsed).toBe(true);
});

test("makes an id when a label slot is added after the first render", async () => {
    const el = await make({ link: "" });
    expect(el.hasAttribute("id")).toBe(false);

    el.innerHTML = `<span slot="label">Added later</span>`;
    await new Promise((resolve) => setTimeout(resolve));
    await el.updateComplete;
    expect(el.id).toBe("added-later");
});
