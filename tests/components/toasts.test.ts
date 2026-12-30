import { beforeEach, expect, test } from "bun:test";
import "../../src/components/toasts/toasts.ts";
import type { KToasts } from "../../src/components/toasts/toasts.ts";
import { KTriggerStatusEvent, type RequestedStatus } from "../../src/core/events/common.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(attributes = "", content = "") {
    document.body.innerHTML = `<k-toasts ${attributes}>${content}</k-toasts>`;
    const host = document.querySelector("k-toasts") as KToasts;
    // Activation waits for the render queue.
    await Bun.sleep(0);
    await host.updateComplete;
    return host;
}

async function request(host: KToasts, status: RequestedStatus) {
    host.dispatchEvent(new KTriggerStatusEvent(null, status));
    await Bun.sleep(0);
}

function toasts(host: KToasts) {
    return [...host.querySelectorAll("k-toast")];
}

test("adds a toast for a requested status", async () => {
    const host = await mount();
    await request(host, { state: "danger", color: "primary", message: "Failed" });

    const [toast] = toasts(host);
    expect(toast!.template).toBe("danger");
    expect(toast!.color).toBe("primary");
    expect(toast!.body).toBe("Failed");
});

test("shows a status without a template as a plain toast", async () => {
    const host = await mount();
    await request(host, { state: "loading", message: "Working" });
    await request(host, {});

    expect(toasts(host).map((toast) => [toast.template, toast.body])).toEqual([
        [null, "Working"],
        [null, ""],
    ]);
});

test("adds nothing when passive or cancelled, and reports what it adds", async () => {
    const host = await mount("data-k-passive");
    const seen: string[] = [];
    for (const type of ["k:before:status", "k:after:status"]) host.addEventListener(type, () => seen.push(type));
    await request(host, { message: "Hello" });
    expect(toasts(host)).toHaveLength(0);
    expect(seen).toEqual(["k:before:status"]);

    host.removeAttribute("data-k-passive");
    await request(host, { message: "Hello" });
    expect(seen).toEqual(["k:before:status", "k:before:status", "k:after:status"]);

    host.addEventListener("k:before:status", (e) => e.preventDefault());
    await request(host, { message: "Again" });
    expect(toasts(host)).toHaveLength(1);
});

test("removes the oldest toasts past max", async () => {
    const host = await mount('max="2"', '<k-toast body="a"></k-toast><k-toast body="b"></k-toast>');
    await request(host, { message: "c" });

    expect(toasts(host).map((toast) => toast.body || toast.getAttribute("body"))).toEqual(["b", "c"]);
});
