import { beforeEach, expect, test } from "bun:test";
import "../../src/components/status/status.ts";
import type { KStatus } from "../../src/components/status/status.ts";
import { KTriggerStatusEvent } from "../../src/core/events/common.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(markup: string) {
    document.body.innerHTML = markup;
    const status = document.querySelector("k-status") as KStatus;
    await status.updateComplete;
    return status;
}

test("shows nothing until it has a state", async () => {
    const status = await mount(`<k-status></k-status>`);
    expect(status.shadowRoot!.querySelector(".symbol")).toBeNull();

    status.state = "danger";
    await status.updateComplete;
    expect(status.shadowRoot!.querySelector("k-icon")?.getAttribute("name")).toBe("octagon-alert");
    expect(status.style.getPropertyValue("--_status-color")).toBe("var(--k-color-danger)");
});

test("loading spins in text-weak, and color overrides it", async () => {
    const status = await mount(`<k-status state="loading"></k-status>`);
    expect(status.shadowRoot!.querySelector("k-spinner")).not.toBeNull();
    expect(status.style.getPropertyValue("--_status-color")).toBe("var(--k-color-text-weak)");

    status.color = "primary";
    await status.updateComplete;
    expect(status.style.getPropertyValue("--_status-color")).toBe("var(--k-color-primary)");
});

test("a message puts the symbol in a tooltip", async () => {
    const status = await mount(`<k-status state="info"></k-status>`);
    expect(status.shadowRoot!.querySelector("k-tooltip")).toBeNull();

    status.message = "Saved";
    await status.updateComplete;
    expect(status.shadowRoot!.querySelector("k-tooltip")).not.toBeNull();
});

test("slotted state shows in place of the state's symbol, even with no state", async () => {
    const status = await mount(`<k-status><b slot="state">!</b></k-status>`);
    expect(status.shadowRoot!.querySelector("slot[name=state]")).not.toBeNull();
    expect(status.shadowRoot!.querySelector("k-icon")).toBeNull();
});

test("a k:trigger:status event sent to it sets the fields it carries", async () => {
    const status = await mount(`<k-status state="info" message="Hi"></k-status>`);

    status.dispatchEvent(new KTriggerStatusEvent(null, { state: "success", color: "accent" }, false));
    expect([status.state, status.color, status.message]).toEqual(["success", "accent", "Hi"]);

    status.dispatchEvent(new KTriggerStatusEvent(null, { message: "", color: "" }, false));
    expect([status.state, status.color, status.message]).toEqual(["success", null, ""]);
});

test("a null field in a k:trigger:status event leaves the value, and an empty one clears it", async () => {
    const status = await mount(`<k-status state="info" color="accent" message="Hi"></k-status>`);

    status.dispatchEvent(new KTriggerStatusEvent(null, { state: null, color: null, message: null }, false));
    expect([status.state, status.color, status.message]).toEqual(["info", "accent", "Hi"]);

    status.dispatchEvent(new KTriggerStatusEvent(null, { state: "" }, false));
    expect(status.state).toBe("");
});

test("a k:trigger:status event from inside is not for it", async () => {
    const status = await mount(`<k-status state="info"><b slot="state">!</b></k-status>`);
    status.querySelector("b")!.dispatchEvent(new KTriggerStatusEvent(null, { state: "danger" }, true));
    expect(status.state).toBe("info");
});

test("k:before:status carries the requested fields, and cancelling it keeps the status", async () => {
    const status = await mount(`<k-status state="info"></k-status>`);
    const requested: unknown[] = [];
    status.addEventListener("k:before:status", (e) => {
        requested.push(e.detail.state);
        e.preventDefault();
    });

    status.dispatchEvent(new KTriggerStatusEvent(null, { state: "danger" }));
    expect(requested).toEqual(["danger"]);
    expect(status.state).toBe("info");
});

test("a passive status fires the request event and stays as it is", async () => {
    const status = await mount(`<k-status data-k-passive state="info"></k-status>`);
    const seen: string[] = [];
    for (const type of ["k:before:status", "k:after:status"]) status.addEventListener(type, () => seen.push(type));

    status.dispatchEvent(new KTriggerStatusEvent(null, { state: "danger" }));
    expect(seen).toEqual(["k:before:status"]);
    expect(status.state).toBe("info");
});

test("k:after:status carries the status it now shows, not the one asked for", async () => {
    const status = await mount(`<k-status state="info" message="Hi"></k-status>`);
    const shown: unknown[] = [];
    status.addEventListener("k:after:status", (e) =>
        shown.push({ ...e.detail, source: e.detail.source === status ? "status" : "other" }),
    );

    status.dispatchEvent(new KTriggerStatusEvent(null, { state: "success", color: null, message: null }));
    expect(shown).toEqual([{ state: "success", color: null, message: "Hi", source: "status" }]);
});

test("cancelling k:before:status fires no k:after:status", async () => {
    const status = await mount(`<k-status state="info"></k-status>`);
    let changes = 0;
    status.addEventListener("k:before:status", (e) => e.preventDefault());
    status.addEventListener("k:after:status", () => changes++);

    status.dispatchEvent(new KTriggerStatusEvent(null, { state: "danger" }));
    expect(changes).toBe(0);
});

test("events carry the element that sent them in detail.source", async () => {
    const status = await mount(`<k-status></k-status>`);
    const event = new KTriggerStatusEvent(status, { state: "info" }, false);
    expect(event.detail.source).toBe(status);
    expect(event.bubbles).toBe(false);
});
