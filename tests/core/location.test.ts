import { afterEach, expect, test } from "bun:test";
import { listenForHashChange } from "../../src/core/location.ts";
import type { Releasable } from "../../src/core/releasable.ts";

const listeners: Releasable[] = [];

function listen(listener: () => void) {
    const handle = listenForHashChange(listener);
    listeners.push(handle);
    return handle;
}

afterEach(() => {
    for (const listener of listeners.splice(0)) listener.release();
});

function changeHash() {
    window.dispatchEvent(new Event("hashchange"));
}

test("every listener hears a hash change once", () => {
    let first = 0;
    let second = 0;
    listen(() => first++);
    listen(() => second++);
    changeHash();
    expect([first, second]).toEqual([1, 1]);
});

test("a listener that stopped hears nothing", () => {
    let calls = 0;
    const listener = listen(() => calls++);
    listener.release();
    changeHash();
    expect(calls).toBe(0);
});

test("stopping twice does not stop another listener", () => {
    let calls = 0;
    const stopFirst = listen(() => {});
    listen(() => calls++);
    stopFirst.release();
    stopFirst.release();
    changeHash();
    expect(calls).toBe(1);
});

test("a change is heard once after the last listener left and a new one came", () => {
    let calls = 0;
    function listener() {
        calls++;
    }
    for (let cycle = 0; cycle < 3; cycle++) listenForHashChange(listener).release();
    listen(listener);
    changeHash();
    expect(calls).toBe(1);
});
