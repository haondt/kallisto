import { beforeEach, expect, test } from "bun:test";
import { KallistoElement } from "../../src/core/base/element.ts";

const calls: string[] = [];
class Probe extends KallistoElement {
    override reconnectedCallback() {
        super.reconnectedCallback();
        calls.push(`reconnected ${this.id}`);
    }
    override swapCompletedCallback() {
        super.swapCompletedCallback();
        calls.push(`completed ${this.id}`);
    }
}
customElements.define("k-htmx-probe", Probe);

beforeEach(() => {
    document.body.innerHTML = "";
    calls.length = 0;
});

function mount(html: string) {
    document.body.innerHTML = html;
    calls.length = 0;
}

function fire(type: string, detail: object) {
    document.dispatchEvent(new CustomEvent(type, { detail }));
}

function swap(targets: Element[], newContent: (task: object) => Node[] = () => []) {
    const ctx = {};
    const tasks = targets.map((target) => ({ target }));
    fire("htmx:before:swap", { ctx, tasks });
    for (const task of tasks) fire("htmx:after:settle", { task, newContent: newContent(task) });
    return { ctx, tasks };
}

test("a settled swap reconnects the elements inside its target, and the target itself", () => {
    mount(
        `<k-htmx-probe id="target"><k-htmx-probe id="inner"></k-htmx-probe></k-htmx-probe><k-htmx-probe id="outside"></k-htmx-probe>`,
    );

    swap([document.querySelector("#target")!]);

    expect(calls).toEqual(["reconnected target", "reconnected inner"]);
});

test("the response's detached copy of a morphed node is left alone", () => {
    mount(`<k-htmx-probe id="target"></k-htmx-probe>`);
    const detached = document.createElement("k-htmx-probe");
    detached.id = "detached";

    swap([document.querySelector("#target")!], () => [detached, document.createTextNode("text")]);

    expect(calls).toEqual(["reconnected target"]);
});

test("nodes a swap inserted are reconnected, and none twice when one holds another", () => {
    mount(`<div id="target"><k-htmx-probe id="added"><k-htmx-probe id="inner"></k-htmx-probe></k-htmx-probe></div>`);
    const target = document.querySelector("#target")!;
    const added = document.querySelector("#added")!;
    const inner = document.querySelector("#inner")!;

    swap([target], () => [added, inner]);

    expect(calls).toEqual(["reconnected added", "reconnected inner"]);
});

test("the swap completes once, after its tasks, on the roots that settled", () => {
    mount(
        `<k-htmx-probe id="a"><k-htmx-probe id="a-inner"></k-htmx-probe></k-htmx-probe><k-htmx-probe id="b"></k-htmx-probe>`,
    );
    const { ctx } = swap([document.querySelector("#a")!, document.querySelector("#b")!]);
    expect(calls.filter((call) => call.startsWith("completed"))).toEqual([]);

    fire("htmx:finally:swap", { ctx });

    expect(calls.filter((call) => call.startsWith("completed"))).toEqual([
        "completed a",
        "completed a-inner",
        "completed b",
    ]);
});

test("overlapping swaps complete their own roots only", () => {
    mount(`<k-htmx-probe id="a"></k-htmx-probe><k-htmx-probe id="b"></k-htmx-probe>`);
    const first = swap([document.querySelector("#a")!]);
    const second = swap([document.querySelector("#b")!]);
    calls.length = 0;

    fire("htmx:finally:swap", { ctx: first.ctx });
    expect(calls).toEqual(["completed a"]);

    fire("htmx:finally:swap", { ctx: second.ctx });
    expect(calls).toEqual(["completed a", "completed b"]);
});

test("a root that left the document before the swap ended isn't completed", () => {
    mount(`<k-htmx-probe id="a"></k-htmx-probe>`);
    const { ctx } = swap([document.querySelector("#a")!]);
    document.body.innerHTML = "";
    calls.length = 0;

    fire("htmx:finally:swap", { ctx });

    expect(calls).toEqual([]);
});

test("a swap that failed before any task settled completes nothing", () => {
    mount(`<k-htmx-probe id="a"></k-htmx-probe>`);
    const ctx = {};
    fire("htmx:before:swap", { ctx, tasks: [{ target: document.querySelector("#a") }] });

    fire("htmx:finally:swap", { ctx });

    expect(calls).toEqual([]);
});
