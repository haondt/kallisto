import { expect, test } from "bun:test";
import { html } from "lit";
import { COMPONENT_STATES } from "../../../src/core/base/component-states.ts";
import { KallistoElement } from "../../../src/core/base/element.ts";
import { KAfterReadyEvent } from "../../../src/core/events/common.ts";

class ReadyTest extends KallistoElement {}
customElements.define("element-test-ready", ReadyTest);

function connect() {
    const element = document.createElement("element-test-ready") as ReadyTest;
    const heard: Event[] = [];
    element.addEventListener(KAfterReadyEvent.type, (e) => heard.push(e));
    document.body.append(element);
    return { element, heard };
}

test("elementInternals is the same object each time", () => {
    const element = document.createElement("element-test-ready") as ReadyTest;

    expect(element.elementInternals).toBe(element.elementInternals);
});

test("an element is ready once it has rendered, and says so", async () => {
    const { element, heard } = connect();
    expect(element.elementInternals.states.has(COMPONENT_STATES.ready)).toBe(false);
    expect(heard).toHaveLength(0);

    await element.updateComplete;

    expect(element.elementInternals.states.has(COMPONENT_STATES.ready)).toBe(true);
    expect(heard).toHaveLength(1);
});

test("an element says it is ready only once", async () => {
    const { element, heard } = connect();
    await element.updateComplete;

    element.requestUpdate();
    await element.updateComplete;
    element.remove();
    document.body.append(element);
    await element.updateComplete;

    expect(heard).toHaveLength(1);
});

class OverridesFirstUpdated extends KallistoElement {
    sawReady = false;
    protected override firstUpdated() {
        this.sawReady = this.elementInternals.states.has(COMPONENT_STATES.ready);
    }
}
customElements.define("element-test-overrides-first-updated", OverridesFirstUpdated);

test("an element that overrides firstUpdated without calling super is still ready, after its own firstUpdated", async () => {
    const element = document.createElement("element-test-overrides-first-updated") as OverridesFirstUpdated;
    const heard: Event[] = [];
    element.addEventListener(KAfterReadyEvent.type, (e) => heard.push(e));
    document.body.append(element);
    await element.updateComplete;

    expect(element.sawReady).toBe(false);
    expect(element.elementInternals.states.has(COMPONENT_STATES.ready)).toBe(true);
    expect(heard).toHaveLength(1);
});

class RendersReadyTest extends KallistoElement {
    protected override createRenderRoot() {
        const root = super.createRenderRoot();
        root.append(document.createElement("element-test-ready"));
        return root;
    }
}
customElements.define("element-test-renders-ready", RendersReadyTest);

function listenForReady(element: Element) {
    const heard: Event[] = [];
    element.addEventListener(KAfterReadyEvent.type, (e) => heard.push(e));
    return heard;
}

test("an element rendered by a Kallisto component is ready, but doesn't say so", async () => {
    const outer = document.createElement("element-test-renders-ready") as RendersReadyTest;
    document.body.append(outer);
    const inner = outer.shadowRoot!.querySelector("element-test-ready") as ReadyTest;
    const heard = listenForReady(inner);
    await inner.updateComplete;

    expect(inner.elementInternals.states.has(COMPONENT_STATES.ready)).toBe(true);
    expect(heard).toHaveLength(0);
});

test("an element in the shadow root of another kind of element says it is ready", async () => {
    const host = document.createElement("div");
    const inner = document.createElement("element-test-ready") as ReadyTest;
    const heard = listenForReady(inner);
    host.attachShadow({ mode: "open" }).append(inner);
    document.body.append(host);
    await inner.updateComplete;

    expect(heard).toHaveLength(1);
});

class RendersReadyInTemplate extends KallistoElement {
    protected override render() {
        return html`<element-test-ready></element-test-ready>`;
    }
}
customElements.define("element-test-renders-ready-in-template", RendersReadyInTemplate);

test("an element says it is ready once the elements it rendered have rendered", async () => {
    const outer = document.createElement("element-test-renders-ready-in-template") as RendersReadyInTemplate;
    const innerReadyWhenHeard: boolean[] = [];
    outer.addEventListener(KAfterReadyEvent.type, () => {
        const rendered = outer.shadowRoot!.querySelector("element-test-ready") as ReadyTest;
        innerReadyWhenHeard.push(rendered.elementInternals.states.has(COMPONENT_STATES.ready));
    });
    const heard = listenForReady(outer);
    document.body.append(outer);
    await outer.updateComplete;
    await (outer.shadowRoot!.querySelector("element-test-ready") as ReadyTest).updateComplete;

    expect(innerReadyWhenHeard).toEqual([true]);
    expect(heard).toHaveLength(1);
});

class RendersRendersReady extends KallistoElement {
    protected override createRenderRoot() {
        const root = super.createRenderRoot();
        root.append(document.createElement("element-test-renders-ready"));
        return root;
    }
}
customElements.define("element-test-renders-renders-ready", RendersRendersReady);

test("an element waits for the elements rendered inside the ones it rendered", async () => {
    const outer = document.createElement("element-test-renders-renders-ready") as RendersRendersReady;
    const heard = listenForReady(outer);
    document.body.append(outer);
    const middle = outer.shadowRoot!.querySelector("element-test-renders-ready") as RendersReadyTest;
    const innermost = middle.shadowRoot!.querySelector("element-test-ready") as ReadyTest;
    await outer.updateComplete;
    await middle.updateComplete;
    await innermost.updateComplete;

    expect(innermost.elementInternals.states.has(COMPONENT_STATES.ready)).toBe(true);
    expect(heard).toHaveLength(1);
});

class RemovesWhatItRendered extends KallistoElement {
    protected override createRenderRoot() {
        const root = super.createRenderRoot();
        const nested = document.createElement("element-test-ready");
        root.append(nested);
        nested.remove();
        return root;
    }
}
customElements.define("element-test-removes-what-it-rendered", RemovesWhatItRendered);

test("an element doesn't wait for an element it rendered and then removed", async () => {
    const element = document.createElement("element-test-removes-what-it-rendered") as RemovesWhatItRendered;
    const heard = listenForReady(element);
    document.body.append(element);
    await element.updateComplete;

    expect(heard).toHaveLength(1);
});
