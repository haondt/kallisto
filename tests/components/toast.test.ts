import { beforeEach, expect, test } from "bun:test";
import "../../src/components/toast/toast.ts";
import type { KToast } from "../../src/components/toast/toast.ts";
import { KTriggerOffEvent } from "../../src/core/events/common.ts";

const DURATION_MS = 60;
const LEAVE_MS = 40;

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(attributes = 'duration="0"', content = "") {
    document.body.innerHTML = `<k-toast ${attributes} style="--_toast-leave-duration: ${LEAVE_MS}ms">${content}</k-toast>`;
    const host = document.querySelector("k-toast") as KToast;
    // Activation waits for the render queue.
    await Bun.sleep(0);
    await host.updateComplete;
    return host;
}

function timed() {
    return mount(`duration="${DURATION_MS}ms"`);
}
function enter(host: KToast) {
    return host.dispatchEvent(new PointerEvent("pointerenter"));
}
function leave(host: KToast) {
    return host.dispatchEvent(new PointerEvent("pointerleave"));
}
function frame(host: KToast) {
    return host.shadowRoot!.querySelector("k-lite-frame")!;
}
function title(host: KToast) {
    return host.shadowRoot!.querySelector(".title");
}
function closeButton(host: KToast) {
    return host.shadowRoot!.querySelector<HTMLElement>("k-icon-button")!;
}

function listen(host: KToast) {
    const seen: string[] = [];
    for (const type of ["k:before:off", "k:after:off"])
        document.body.addEventListener(type, (e) => {
            if (e.target === host) seen.push(`${type} ${(e as CustomEvent).detail.reason}`);
        });
    return seen;
}

test("the template sets the title, icon and color, which label and color override", async () => {
    const host = await mount('duration="0" template="danger"');
    expect(title(host)!.textContent).toContain("Danger");
    expect(title(host)!.querySelector("k-icon")!.getAttribute("name")).toBe("octagon-alert");
    expect(frame(host).getAttribute("style")).toContain("--k-color-danger");

    host.label = "Backups";
    host.color = "primary";
    await host.updateComplete;
    expect(title(host)!.textContent).toContain("Backups");
    expect(frame(host).getAttribute("style")).toContain("--k-color-primary");
});

test("it has no title without a template or a label", async () => {
    const host = await mount('duration="0" body="Saved"');
    expect(title(host)).toBeNull();
});

test("the default slot takes the place of body", async () => {
    const plain = await mount('duration="0" body="Saved"');
    expect(frame(plain).textContent).toContain("Saved");

    const slotted = await mount('duration="0" body="Saved"', "<em>Kept</em>");
    expect(frame(slotted).textContent).not.toContain("Saved");
    expect(frame(slotted).querySelector("slot")).not.toBeNull();
});

test("the close button removes it through the off events", async () => {
    const host = await mount();
    const seen = listen(host);
    closeButton(host).click();
    expect(host.isConnected).toBe(false);
    expect(seen).toEqual(["k:before:off close", "k:after:off close"]);
});

test("k:trigger:off removes it with the reason it was given", async () => {
    const host = await mount();
    const seen = listen(host);
    host.dispatchEvent(new KTriggerOffEvent(null, "done"));
    expect(host.isConnected).toBe(false);
    expect(seen).toEqual(["k:before:off done", "k:after:off done"]);
});

test("a cancelled k:before:off keeps it", async () => {
    const host = await mount();
    host.addEventListener("k:before:off", (e) => e.preventDefault());
    closeButton(host).click();
    expect(host.isConnected).toBe(true);
});

test("passive asks to close and stays", async () => {
    const host = await mount('duration="0" data-k-passive');
    const seen = listen(host);
    closeButton(host).click();
    expect(host.isConnected).toBe(true);
    expect(seen).toEqual(["k:before:off close"]);
});

test("it times out after its duration", async () => {
    const host = await timed();
    const seen = listen(host);
    await Bun.sleep(DURATION_MS * 2);
    expect(host.isConnected).toBe(false);
    expect(seen).toEqual(["k:before:off timeout", "k:after:off timeout"]);
});

test("a duration of 0 keeps it, also after the pointer leaves", async () => {
    const host = await mount();
    enter(host);
    leave(host);
    await Bun.sleep(LEAVE_MS * 2);
    expect(host.isConnected).toBe(true);
});

test("hovering pauses the countdown", async () => {
    const host = await timed();
    enter(host);
    await Bun.sleep(DURATION_MS * 2);
    expect(host.isConnected).toBe(true);
});

test("after leaving, it stays for the leave duration even when less of its duration is left", async () => {
    const host = await timed();
    await Bun.sleep(DURATION_MS - 20);
    enter(host);
    leave(host);
    await Bun.sleep(LEAVE_MS - 15);
    expect(host.isConnected).toBe(true);
    await Bun.sleep(LEAVE_MS);
    expect(host.isConnected).toBe(false);
});

test("after leaving, it still waits out what is left of its duration", async () => {
    const host = await mount('duration="200ms"');
    enter(host);
    leave(host);
    await Bun.sleep(LEAVE_MS * 2);
    expect(host.isConnected).toBe(true);
    await Bun.sleep(200);
    expect(host.isConnected).toBe(false);
});

test("entering again resets the leave countdown", async () => {
    const host = await timed();
    await Bun.sleep(DURATION_MS - 20);
    enter(host);
    leave(host);
    enter(host);
    await Bun.sleep(LEAVE_MS * 2);
    expect(host.isConnected).toBe(true);
});

test("focus holds it like hovering does, until both have left", async () => {
    const host = await timed();
    enter(host);
    host.dispatchEvent(new FocusEvent("focusin"));
    leave(host);
    await Bun.sleep(DURATION_MS * 2);
    expect(host.isConnected).toBe(true);
    host.dispatchEvent(new FocusEvent("focusout"));
    await Bun.sleep(DURATION_MS + LEAVE_MS);
    expect(host.isConnected).toBe(false);
});
