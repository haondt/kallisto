import { afterEach, expect, spyOn, test } from "bun:test";
import "../../src/index.ts";
import { componentTags } from "../../scripts/css/tags.ts";
import type { KallistoElement } from "../../src/core/base/element.ts";
import { RenderQueue } from "../../src/core/base/render-queue.ts";
import { resetConfiguration } from "../../src/core/config/configuration.ts";

const READY = "ready";

afterEach(async () => {
    document.body.innerHTML = "";
    document.head.innerHTML = "";
    resetConfiguration();
    await new Promise((resolve) => setTimeout(resolve, 20));
});

function turnOnProgressive(tokens = "") {
    document.head.innerHTML = `<meta name="kallisto-config" data-k-progressive="${tokens}">`;
}

function isReady(element: Element) {
    return (element as unknown as { internals?: { states: Set<string> } }).internals?.states.has(READY) ?? false;
}

function find(selector: string) {
    return document.querySelector<KallistoElement>(selector)!;
}

test("renders at once when progressive rendering is off", () => {
    document.body.innerHTML = "<k-card></k-card>";

    expect(find("k-card").shadowRoot).not.toBeNull();
});

async function recordRenderOrder(tokens: string) {
    turnOnProgressive(tokens);
    const order: string[] = [];
    document.addEventListener("k:after:ready", (e) => order.push((e.target as Element).id), { capture: true });
    document.body.innerHTML = `
        <k-card id="first"><k-card id="deep"></k-card></k-card>
        <k-card id="second"></k-card>`;

    expect(find("#first").shadowRoot).toBeNull();
    await Promise.all([find("#deep").updateComplete, find("#second").updateComplete]);
    return order;
}

test("renders in document order, and resolves updateComplete after the element's turn", async () => {
    expect(await recordRenderOrder("")).toEqual(["first", "deep", "second"]);
});

test("renders shallower elements first with order:breadth", async () => {
    turnOnProgressive("order:breadth");
    document.body.innerHTML = '<div id="first"><div id="deep"></div></div><div id="second"></div>';
    const order: string[] = [];
    const queue = new RenderQueue();
    for (const id of ["first", "deep", "second"]) {
        queue.enqueue(document.getElementById(id)!, async () => {
            order.push(id);
        });
    }
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(order).toEqual(["first", "second", "deep"]);
});

test("an element added mid-load takes its place in document order", async () => {
    turnOnProgressive("minblocklimit:0.001 maxblocklimit:0.001");
    const order: string[] = [];
    document.addEventListener("k:after:ready", (e) => order.push((e.target as Element).id), { capture: true });
    document.body.innerHTML = '<k-card id="first"></k-card><k-card id="last"></k-card>';
    await find("#first").updateComplete;
    find("#last").insertAdjacentHTML("beforebegin", '<k-card id="middle"></k-card>');
    await find("#last").updateComplete;

    expect(order).toEqual(["first", "middle", "last"]);
});

test("gives the browser a frame once the block limit has passed", async () => {
    turnOnProgressive("minblocklimit:0.001 maxblocklimit:0.001");
    document.body.innerHTML = '<k-card id="first"></k-card><k-card id="last"></k-card>';
    await find("#first").updateComplete;
    await Promise.resolve();

    expect(isReady(find("#last"))).toBe(false);
    await find("#last").updateComplete;
    expect(isReady(find("#last"))).toBe(true);
});

test("skips an element removed before its turn, and queues it again when it comes back", async () => {
    turnOnProgressive();
    document.body.innerHTML = "<k-card></k-card>";
    const card = find("k-card");
    card.remove();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(card.shadowRoot).toBeNull();

    document.body.append(card);
    await card.updateComplete;
    expect(card.shadowRoot).not.toBeNull();
});

test("every component survives being removed before its turn, and renders on its turn", async () => {
    const tags = await componentTags();
    const errors: unknown[] = [];
    function record(e: Event) {
        errors.push((e as ErrorEvent).error);
    }
    window.addEventListener("error", record);
    turnOnProgressive();

    for (const tag of tags) document.body.append(document.createElement(tag));
    document.body.innerHTML = "";
    for (const tag of tags) document.body.append(document.createElement(tag));
    const elements = [...document.body.children] as KallistoElement[];
    await Promise.all(elements.map((element) => element.updateComplete));

    window.removeEventListener("error", record);
    expect(errors).toEqual([]);
    expect(elements.filter((element) => !isReady(element)).map((element) => element.localName)).toEqual([]);
});

test("during:load stops queueing once the loaded page has rendered", async () => {
    turnOnProgressive("during:load");
    const queue = new RenderQueue();
    let activations = 0;
    async function activate() {
        activations++;
    }

    queue.enqueue(document.body, activate);
    await new Promise((resolve) => setTimeout(resolve, 20));
    window.dispatchEvent(new Event("load"));

    expect(activations).toBe(1);
    queue.enqueue(document.createElement("div"), activate);
    expect(activations).toBe(2);
});

// Counts the frames the queue waits for while it activates eight items that each take 10ms, with frames of 40ms
async function countFrames(tokens: string) {
    resetConfiguration();
    turnOnProgressive(tokens);
    const frame = spyOn(globalThis, "requestAnimationFrame").mockImplementation(
        (callback) => setTimeout(callback, 40) as unknown as number,
    );
    const queue = new RenderQueue();
    let activations = 0;
    async function activate() {
        const startedAt = performance.now();
        while (performance.now() - startedAt < 10);
        activations++;
    }

    for (let item = 0; item < 8; item++) queue.enqueue(document.createElement("div"), activate);
    while (activations < 8) await new Promise((resolve) => setTimeout(resolve, 10));
    await new Promise((resolve) => setTimeout(resolve, 60));

    const frames = frame.mock.calls.length;
    frame.mockRestore();
    return frames;
}

test("runs as long as the last frame took, between the two block limits", async () => {
    expect(await countFrames("minblocklimit:5 maxblocklimit:5")).toBe(8);
    expect(await countFrames("minblocklimit:5 maxblocklimit:20")).toBe(4);
    expect(await countFrames("minblocklimit:5 maxblocklimit:100")).toBe(2);
});
