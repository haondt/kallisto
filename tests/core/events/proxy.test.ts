import { expect, test } from "bun:test";
import { KallistoElement } from "../../../src/core/base/element.ts";
import { KTriggerOffEvent, KTriggerOnEvent, KTriggerToggleEvent } from "../../../src/core/events/common.ts";
import { ProxyEvents, type ProxyEventsOptions } from "../../../src/core/events/proxy.ts";
import { ON_OFF_TRIGGER_EVENTS } from "../../../src/core/on-off.ts";

class TestProxy extends KallistoElement {}
customElements.define("test-proxy", TestProxy);

function mountProxy(options: Omit<ProxyEventsOptions, "getSource">) {
    const host = document.createElement("test-proxy") as TestProxy;
    const source = document.createElement("span");
    host.append(source);
    document.body.append(host);
    new ProxyEvents(host, { getSource: () => source, ...options });
    return { host, source };
}

function fromSource(source: Element, host: Element, type: string, detail: object, cancelable = true) {
    const event = new CustomEvent(type, { detail: { ...detail, source }, bubbles: true, composed: true, cancelable });
    source.dispatchEvent(event);
    return { event, host };
}

test("trigger sends the commands that reach the host on to the source", () => {
    const { host, source } = mountProxy({ trigger: { events: ON_OFF_TRIGGER_EVENTS } });
    const seen: string[] = [];
    for (const Trigger of ON_OFF_TRIGGER_EVENTS)
        source.addEventListener(Trigger.type, (e) => seen.push(`${e.type} ${e.target === source}`));

    host.dispatchEvent(new KTriggerOnEvent(host));
    host.dispatchEvent(new KTriggerOffEvent(host));
    host.dispatchEvent(new KTriggerToggleEvent(host));

    expect(seen).toEqual(["k:trigger:on true", "k:trigger:off true", "k:trigger:toggle true"]);
});

test("trigger sends a type name with the detail and the host as source, and an event without detail as it is", () => {
    const { host, source } = mountProxy({ trigger: { events: ["k:trigger:status", "change"] } });
    const seen: unknown[] = [];
    source.addEventListener("k:trigger:status", (e) => {
        const { source: sender, ...detail } = (e as CustomEvent).detail;
        seen.push({ ...detail, source: sender === host ? "host" : "other" });
    });
    source.addEventListener("change", (e) => seen.push(e instanceof CustomEvent));

    host.dispatchEvent(new CustomEvent("k:trigger:status", { detail: { state: "success", source: null } }));
    host.dispatchEvent(new Event("change"));

    expect(seen).toEqual([{ state: "success", source: "host" }, false]);
});

test("trigger gives the source the copy that beforeSend changed, and runs afterSend after sending", () => {
    const order: string[] = [];
    const { host, source } = mountProxy({
        trigger: {
            events: ["k:trigger:status"],
            beforeSend: (copy) => {
                (copy as CustomEvent).detail.state = "mapped";
            },
            afterSend: () => order.push("afterSend"),
        },
    });
    source.addEventListener("k:trigger:status", (e) => order.push((e as CustomEvent).detail.state));

    host.dispatchEvent(new CustomEvent("k:trigger:status", { detail: { state: "success", source: null } }));

    expect(order).toEqual(["mapped", "afterSend"]);
});

test("trigger waits for a source that is a promise", async () => {
    const late = document.createElement("span");
    const { host } = mountProxy({ trigger: { events: ["k:trigger:status"], getSource: async () => late } });
    const seen: string[] = [];
    late.addEventListener("k:trigger:status", () => seen.push("heard"));

    host.dispatchEvent(new CustomEvent("k:trigger:status", { detail: { source: null } }));
    expect(seen).toEqual([]);
    await Promise.resolve();

    expect(seen).toEqual(["heard"]);
});

test("before asks as the host in place of the source, and cancels the source's event when refused", () => {
    const { host, source } = mountProxy({ before: { events: ["k:before:x"] } });
    const heard: string[] = [];
    document.body.addEventListener("k:before:x", (e) => {
        const { source: sender, state } = (e as CustomEvent).detail;
        heard.push(`${state} ${sender === host ? "host" : "other"}`);
    });

    const allowed = fromSource(source, host, "k:before:x", { state: "on" });
    expect(allowed.event.defaultPrevented).toBe(false);
    expect(heard).toEqual(["on host"]);

    document.body.addEventListener("k:before:x", (e) => e.preventDefault(), { once: true });
    const refused = fromSource(source, host, "k:before:x", { state: "off" });
    expect(refused.event.defaultPrevented).toBe(true);
});

test("before runs afterSend with the answer, and a passive host refuses", () => {
    const answers: boolean[] = [];
    const { host, source } = mountProxy({
        before: { events: ["k:before:x"], afterSend: (_, shouldProceed) => answers.push(shouldProceed) },
    });

    fromSource(source, host, "k:before:x", {});
    host.passive = true;
    const passive = fromSource(source, host, "k:before:x", {});

    expect(answers).toEqual([true, false]);
    expect(passive.event.defaultPrevented).toBe(true);
});

test("before ignores events that don't come from the source", () => {
    const { host } = mountProxy({ before: { events: ["k:before:x"] } });
    const other = document.createElement("span");
    host.append(other);
    const heard: string[] = [];
    document.body.addEventListener("k:before:x", (e) => heard.push((e as CustomEvent).detail.state));

    fromSource(other, host, "k:before:x", { state: "other" });

    expect(heard).toEqual(["other"]);
});

test("after sends the source's change again as the host's, as beforeSend changed it, and runs afterSend after", () => {
    const order: string[] = [];
    const { host, source } = mountProxy({
        after: {
            events: ["k:after:x"],
            beforeSend: (copy) => {
                (copy as CustomEvent).detail.state = "mapped";
            },
            afterSend: () => order.push("afterSend"),
        },
    });
    document.body.addEventListener("k:after:x", (e) => {
        const { source: sender, state } = (e as CustomEvent).detail;
        order.push(`${state} ${sender === host ? "host" : "other"}`);
    });

    fromSource(source, host, "k:after:x", { state: "on" }, false);

    expect(order).toEqual(["mapped host", "afterSend"]);
});

test("the host's own listeners don't hear the source's event", () => {
    const { host, source } = mountProxy({ after: { events: ["k:after:x"] } });
    const heard: boolean[] = [];
    host.addEventListener("k:after:x", (e) => heard.push((e as CustomEvent).detail.source === host));

    fromSource(source, host, "k:after:x", {}, false);

    expect(heard).toEqual([true]);
});
