import { beforeEach, expect, test } from "bun:test";
import { KallistoElement } from "../../src/core/base/element.ts";
import { KTriggerOffEvent, KTriggerOnEvent, KTriggerToggleEvent } from "../../src/core/events/common.ts";
import { OnOffStateController } from "../../src/core/on-off.ts";

class TestOpenable extends KallistoElement {
    open = false;
    log: string[] = [];
    onOff = new OnOffStateController(this, {
        isOn: () => this.open,
        setOn: (isOn) => {
            this.open = isOn;
            this.log.push(`set ${isOn}`);
        },
        beforeTurn: (requestedState, reason) => this.log.push(`before turn ${requestedState} ${reason}`),
        afterTurn: (hadChange, requestedState, reason) =>
            this.log.push(`after turn ${hadChange} ${requestedState} ${reason}`),
    });

    constructor() {
        super();
        for (const type of ["k:before:on", "k:after:on", "k:before:off", "k:after:off"])
            this.addEventListener(type, (e) =>
                this.log.push(`${type} ${(e as CustomEvent).detail.reason ?? ""}`.trim()),
            );
    }
}
customElements.define("test-openable", TestOpenable);

beforeEach(() => {
    document.body.innerHTML = "";
});

function mount() {
    const host = document.createElement("test-openable") as TestOpenable;
    document.body.append(host);
    return host;
}

test("turning on asks, sets the state, and reports, in that order", () => {
    const host = mount();

    host.onOff.turnOn();

    expect(host.log).toEqual([
        "before turn on null",
        "k:before:on",
        "set true",
        "after turn true on null",
        "k:after:on",
    ]);
});

test("turning on carries its reason on both events and to the hooks", () => {
    const host = mount();
    const reasons: unknown[] = [];
    host.addEventListener("k:before:on", (e) => reasons.push((e as CustomEvent).detail.reason));
    host.addEventListener("k:after:on", (e) => reasons.push((e as CustomEvent).detail.reason));

    host.onOff.turnOn("pointer");

    expect(reasons).toEqual(["pointer", "pointer"]);
    expect(host.log).toContain("before turn on pointer");
});

test("turning off carries its reason on both events and to the hooks", () => {
    const host = mount();
    host.open = true;
    const reasons: unknown[] = [];
    host.addEventListener("k:before:off", (e) => reasons.push((e as CustomEvent).detail.reason));
    host.addEventListener("k:after:off", (e) => reasons.push((e as CustomEvent).detail.reason));

    host.onOff.turnOff("scroll");

    expect(reasons).toEqual(["scroll", "scroll"]);
    expect(host.log).toContain("before turn off scroll");
    expect(host.log).toContain("after turn true off scroll");
});

test("turning on what is already on, or off what is already off, fires no events and sets nothing", () => {
    const host = mount();

    host.onOff.turnOff();
    host.open = true;
    host.log.length = 0;
    host.onOff.turnOn();

    expect(host.log.filter((entry) => entry.startsWith("k:") || entry.startsWith("set"))).toEqual([]);
});

test("a cancelled request leaves the state alone and fires no after event", () => {
    const host = mount();
    host.addEventListener("k:before:on", (e) => e.preventDefault());

    host.onOff.turnOn();

    expect(host.open).toBe(false);
    expect(host.log).toEqual(["before turn on null", "k:before:on", "after turn false on null"]);
});

test("a passive host fires the request and leaves the state alone", () => {
    const host = mount();
    host.passive = true;

    host.onOff.turnOn();

    expect(host.open).toBe(false);
    expect(host.log).toEqual(["before turn on null", "k:before:on", "after turn false on null"]);
});

test("the before hook runs first even when nothing changes", () => {
    const host = mount();

    host.onOff.turnOff();

    expect(host.log).toEqual(["before turn off null", "after turn false off null"]);
});

test("toggle runs the hooks once, with the direction it picks", () => {
    const host = mount();

    host.onOff.toggle();
    expect(host.open).toBe(true);
    host.log.length = 0;
    host.onOff.toggle();

    expect(host.open).toBe(false);
    expect(host.log.filter((entry) => entry.startsWith("before turn"))).toEqual(["before turn off null"]);
});

test("k:trigger:on, k:trigger:off and k:trigger:toggle sent to the host turn it on and off", () => {
    const host = mount();

    host.dispatchEvent(new KTriggerOnEvent(host));
    expect(host.open).toBe(true);
    host.dispatchEvent(new KTriggerOffEvent(host));
    expect(host.open).toBe(false);
    host.dispatchEvent(new KTriggerToggleEvent(host));
    expect(host.open).toBe(true);
});

test("the reason of a trigger reaches the request and change events it causes", () => {
    const host = mount();

    host.dispatchEvent(new KTriggerOnEvent(host, "hover"));
    host.dispatchEvent(new KTriggerToggleEvent(host, "escape"));

    expect(host.log.filter((entry) => entry.startsWith("k:"))).toEqual([
        "k:before:on hover",
        "k:after:on hover",
        "k:before:off escape",
        "k:after:off escape",
    ]);
});

test("a trigger that bubbles up from inside the host is not the host's to answer", () => {
    const host = mount();
    const child = document.createElement("span");
    host.append(child);

    child.dispatchEvent(new KTriggerOnEvent(child, null, true));

    expect(host.open).toBe(false);
});
