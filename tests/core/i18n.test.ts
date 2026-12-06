import { afterEach, expect, test } from "bun:test";
import { listenForLanguageChange, registerTranslation } from "../../src/core/i18n/index.ts";
import type { Releasable } from "../../src/core/releasable.ts";

const listeners: Releasable[] = [];

function listen(listener: () => void) {
    const handle = listenForLanguageChange(listener);
    listeners.push(handle);
    return handle;
}

afterEach(() => {
    for (const listener of listeners.splice(0)) listener.release();
    document.documentElement.lang = "";
});

function settle() {
    return new Promise((resolve) => setTimeout(resolve));
}

test("every listener hears a language change once", async () => {
    let first = 0;
    let second = 0;
    listen(() => first++);
    listen(() => second++);
    document.documentElement.lang = "fr";
    await settle();
    expect([first, second]).toEqual([1, 1]);
});

test("a listener that stopped hears nothing", async () => {
    let calls = 0;
    const listener = listen(() => calls++);
    listener.release();
    document.documentElement.lang = "fr";
    await settle();
    expect(calls).toBe(0);
});

test("stopping twice does not stop another listener", async () => {
    let calls = 0;
    const stopFirst = listen(() => {});
    listen(() => calls++);
    stopFirst.release();
    stopFirst.release();
    document.documentElement.lang = "fr";
    await settle();
    expect(calls).toBe(1);
});

test("a change is heard once after the last listener left and a new one came", async () => {
    let calls = 0;
    function listener() {
        calls++;
    }
    for (let cycle = 0; cycle < 3; cycle++) listenForLanguageChange(listener).release();
    listen(listener);
    document.documentElement.lang = "fr";
    await settle();
    expect(calls).toBe(1);
});

test("registering a translation for the page's language is a change", () => {
    let calls = 0;
    document.documentElement.lang = "fr";
    listen(() => calls++);
    registerTranslation("fr", {});
    expect(calls).toBe(1);
});

test("registering a translation for another language is not", () => {
    let calls = 0;
    document.documentElement.lang = "fr";
    listen(() => calls++);
    registerTranslation("de", {});
    expect(calls).toBe(0);
});
