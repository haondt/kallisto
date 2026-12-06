import { afterEach, expect, test } from "bun:test";
import { LitElement } from "lit";
import { ElementObservers } from "../../src/core/observe.ts";

class ObserveHost extends LitElement {
    updates = 0;
    readonly observers = new ElementObservers(this);

    protected override updated() {
        this.updates++;
    }
}
customElements.define("observe-test-host", ObserveHost);

function createHost() {
    const host = document.createElement("observe-test-host") as ObserveHost;
    document.body.append(host);
    return host;
}

function changeAttribute(element: Element) {
    element.setAttribute("data-n", String(Math.random()));
}

function settle() {
    return Bun.sleep(0);
}

afterEach(() => {
    document.body.innerHTML = "";
});

test("a host watch reports changes to the host while it is connected", async () => {
    const host = createHost();
    let reports = 0;
    host.observers.observeHostMutations({ attributes: true }, () => reports++);

    changeAttribute(host);
    await settle();

    expect(reports).toBe(1);
});

test("a host watch updates the host when it has no callback", async () => {
    const host = createHost();
    await host.updateComplete;
    host.observers.observeHostMutations({ attributes: true });
    const updatesBefore = host.updates;

    changeAttribute(host);
    await settle();
    await host.updateComplete;

    expect(host.updates).toBeGreaterThan(updatesBefore);
});

test("a host watch does not report while the host is disconnected, and watches again once it reconnects", async () => {
    const host = createHost();
    let reports = 0;
    host.observers.observeHostMutations({ attributes: true }, () => reports++);
    host.remove();

    changeAttribute(host);
    await settle();
    expect(reports).toBe(0);

    document.body.append(host);
    changeAttribute(host);
    await settle();
    expect(reports).toBe(1);
});

test("a host watch registered before the host connects starts when it connects", async () => {
    const host = document.createElement("observe-test-host") as ObserveHost;
    let reports = 0;
    host.observers.observeHostMutations({ attributes: true }, () => reports++);

    document.body.append(host);
    changeAttribute(host);
    await settle();

    expect(reports).toBe(1);
});

test("clear leaves a host watch watching", async () => {
    const host = createHost();
    let reports = 0;
    host.observers.observeHostMutations({ attributes: true }, () => reports++);

    host.observers.clear();
    changeAttribute(host);
    await settle();

    expect(reports).toBe(1);
});

test("releasing a host watch stops it, even after a reconnect", async () => {
    const host = createHost();
    let reports = 0;
    const watch = host.observers.observeHostMutations({ attributes: true }, () => reports++);

    watch.release();
    host.remove();
    document.body.append(host);
    changeAttribute(host);
    await settle();

    expect(reports).toBe(0);
});

test("takeRecords returns the changes not yet reported, and they are not reported", async () => {
    const host = createHost();
    let reports = 0;
    const watch = host.observers.observeHostMutations({ attributes: true }, () => reports++);

    changeAttribute(host);
    const records = watch.takeRecords();
    await settle();

    expect(records).toHaveLength(1);
    expect(reports).toBe(0);
});

test("a watch on another element reports its changes, until it is released", async () => {
    const host = createHost();
    const target = document.createElement("div");
    document.body.append(target);
    let reports = 0;
    const watch = host.observers.observeMutations(target, { attributes: true }, () => reports++);

    changeAttribute(target);
    await settle();
    expect(reports).toBe(1);

    watch.release();
    changeAttribute(target);
    await settle();
    expect(reports).toBe(1);
});

test("clear and a disconnect drop a watch on another element", async () => {
    const host = createHost();
    const target = document.createElement("div");
    document.body.append(target);
    let reports = 0;
    host.observers.observeMutations(target, { attributes: true }, () => reports++);

    host.observers.clear();
    changeAttribute(target);
    await settle();
    expect(reports).toBe(0);

    host.observers.observeMutations(target, { attributes: true }, () => reports++);
    host.remove();
    changeAttribute(target);
    await settle();
    expect(reports).toBe(0);
});

test("releasing a watch twice does nothing the second time", async () => {
    const host = createHost();
    const target = document.createElement("div");
    document.body.append(target);
    let reports = 0;
    const first = host.observers.observeMutations(target, { attributes: true }, () => reports++);
    host.observers.observeMutations(target, { attributes: true }, () => reports++);

    first.release();
    first.release();
    changeAttribute(target);
    await settle();

    expect(reports).toBe(1);
});

test("observeRemoval reports once when the element leaves the document, and not for other changes", async () => {
    const host = createHost();
    const target = document.createElement("div");
    document.body.append(target);
    let reports = 0;
    host.observers.observeRemoval(target, () => reports++);

    document.body.append(document.createElement("span"));
    await settle();
    expect(reports).toBe(0);

    target.remove();
    await settle();
    expect(reports).toBe(1);

    document.body.append(target);
    target.remove();
    await settle();
    expect(reports).toBe(1);
});

test("observeRemoval does not report an element that is moved and still in the document", async () => {
    const host = createHost();
    const target = document.createElement("div");
    const newParent = document.createElement("section");
    document.body.append(target, newParent);
    let reports = 0;
    host.observers.observeRemoval(target, () => reports++);

    newParent.append(target);
    await settle();

    expect(reports).toBe(0);
});

test("observeMutationsUntilResolved reports the element once one resolves after a change, then stops", async () => {
    const host = createHost();
    const target = document.createElement("div");
    document.body.append(target);
    const found = document.createElement("p");
    let resolved: Element | null = null;
    const reported: Element[] = [];
    host.observers.observeMutationsUntilResolved(
        target,
        () => resolved,
        (element) => reported.push(element),
    );

    target.append(document.createElement("span"));
    await settle();
    expect(reported).toEqual([]);

    resolved = found;
    target.append(document.createElement("span"));
    await settle();
    expect(reported).toEqual([found]);

    target.append(document.createElement("span"));
    await settle();
    expect(reported).toEqual([found]);
});
