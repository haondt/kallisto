import { afterEach, expect, test } from "bun:test";
import { html, LitElement } from "lit";
import "../../../src/components/checkbox-control/checkbox-control.ts";
import "../../../src/components/number-control/number-control.ts";
import "../../../src/components/text-control/text-control.ts";
import "../../../src/components/textarea-control/textarea-control.ts";
import { ForwardAttributes } from "../../../src/core/form/forward.ts";

afterEach(() => {
    document.body.innerHTML = "";
});

let counter = 0;
// A host with one native element inside, which carries an attribute of its own.
async function host() {
    class Host extends LitElement {
        constructor() {
            super();
            new ForwardAttributes(this, {
                target: () => this.renderRoot.querySelector("input"),
                names: ["data-a", "data-b"],
            });
        }
        protected override render() {
            return html`<input data-own="mine" data-a="template" />`;
        }
    }
    const tag = `k-forward-host-${counter++}`;
    customElements.define(tag, Host);
    const el = document.createElement(tag) as Host;
    document.body.append(el);
    await el.updateComplete;
    return { el, input: el.shadowRoot!.querySelector("input")! };
}
function tick() {
    return new Promise((resolve) => setTimeout(resolve));
}

test("copies an attribute of the host to the element inside, and takes back only what it copied", async () => {
    const { el, input } = await host();
    // Not on the host, so it was never copied, and the template's own value stays.
    expect(input.getAttribute("data-a")).toBe("template");

    el.setAttribute("data-a", "x");
    await tick();
    expect(input.getAttribute("data-a")).toBe("x");

    el.removeAttribute("data-a");
    await tick();
    expect(input.hasAttribute("data-a")).toBe(false);
    expect(input.getAttribute("data-own")).toBe("mine");
});

test("only the named attributes are copied", async () => {
    const { el, input } = await host();
    el.setAttribute("data-c", "x");
    await tick();

    expect(input.hasAttribute("data-c")).toBe(false);
});

test("a text input passes on text hints, and not aria-label", async () => {
    const el = document.createElement("k-text-control");
    el.setAttribute("aria-label", "Name");
    el.setAttribute("spellcheck", "false");
    document.body.append(el);
    await el.updateComplete;
    const input = el.shadowRoot!.querySelector("input")!;

    expect(input.getAttribute("spellcheck")).toBe("false");
    expect(input.hasAttribute("aria-label")).toBe(false);
});

test("a checkbox has no use for text hints", async () => {
    const el = document.createElement("k-checkbox-control");
    el.setAttribute("spellcheck", "false");
    el.setAttribute("autocorrect", "off");
    document.body.append(el);
    await el.updateComplete;
    const input = el.shadowRoot!.querySelector("input")!;

    expect(input.hasAttribute("spellcheck")).toBe(false);
    expect(input.hasAttribute("autocorrect")).toBe(false);
});

test("a textarea passes on text hints", async () => {
    const el = document.createElement("k-textarea-control");
    el.setAttribute("autocapitalize", "words");
    document.body.append(el);
    await el.updateComplete;

    expect(el.shadowRoot!.querySelector("textarea")!.getAttribute("autocapitalize")).toBe("words");
});

test("a number input passes text hints to the text input inside, which passes them to its own input", async () => {
    const el = document.createElement("k-number-control");
    el.setAttribute("spellcheck", "false");
    document.body.append(el);
    await el.updateComplete;
    const inner = el.shadowRoot!.querySelector("k-text-control")!;
    await inner.updateComplete;
    await tick();

    expect(inner.getAttribute("spellcheck")).toBe("false");
    expect(inner.shadowRoot!.querySelector("input")!.getAttribute("spellcheck")).toBe("false");
});
