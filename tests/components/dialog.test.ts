import { beforeEach, expect, test } from "bun:test";
import "../../src/components/dialog/dialog.ts";
import type { KDialog } from "../../src/components/dialog/dialog.ts";
import { KBeforeOffEvent, KTriggerOffEvent, KTriggerOnEvent } from "../../src/core/events/common.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(attributes = "") {
    document.body.innerHTML = `<k-dialog ${attributes}><button>Inside</button></k-dialog>`;
    const host = document.querySelector("k-dialog") as KDialog;
    await host.updateComplete;
    return { host, dialog: host.shadowRoot!.querySelector("dialog")! };
}

function listen(host: KDialog) {
    const seen: string[] = [];
    for (const type of ["k:before:on", "k:after:on", "k:before:off", "k:after:off"])
        host.addEventListener(type, () => seen.push(type));
    return seen;
}

test("it shows its dialog modally while open, and names it", async () => {
    const { host, dialog } = await mount('label="Settings"');
    expect(dialog.open).toBe(false);
    expect(dialog.getAttribute("aria-label")).toBe("Settings");

    host.open = true;
    await host.updateComplete;
    expect(dialog.open).toBe(true);

    host.open = false;
    await host.updateComplete;
    expect(dialog.open).toBe(false);
});

test("k:trigger:on and k:trigger:off open and close it through the on and off events", async () => {
    const { host } = await mount();
    const seen = listen(host);

    host.dispatchEvent(new KTriggerOnEvent(null));
    expect(host.open).toBe(true);
    host.dispatchEvent(new KTriggerOffEvent(null));
    expect(host.open).toBe(false);
    expect(seen).toEqual(["k:before:on", "k:after:on", "k:before:off", "k:after:off"]);
});

test("Escape closes it only with dismissible, and never lets the browser close it", async () => {
    const { host, dialog } = await mount("open");
    await host.updateComplete;

    const escapeRequest = new Event("cancel", { cancelable: true });
    dialog.dispatchEvent(escapeRequest);
    expect(escapeRequest.defaultPrevented).toBe(true);
    expect(host.open).toBe(true);

    host.dismissible = true;
    await host.updateComplete;
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    expect(host.open).toBe(false);
});

test("a press on the backdrop closes it with dismissible, but a press on its content doesn't", async () => {
    const { host, dialog } = await mount("open dismissible");
    await host.updateComplete;

    host.querySelector("button")!.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));
    expect(host.open).toBe(true);

    dialog.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));
    expect(host.open).toBe(false);
});

test("a press on the backdrop does nothing without dismissible", async () => {
    const { host, dialog } = await mount("open");
    await host.updateComplete;
    dialog.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));
    expect(host.open).toBe(true);
});

test("a cancelled request keeps it open", async () => {
    const { host, dialog } = await mount("open dismissible");
    await host.updateComplete;
    host.addEventListener(KBeforeOffEvent.type, (e) => e.preventDefault());

    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    expect(host.open).toBe(true);
});

test("a close the browser makes is taken in, and a cancelled one shows it again", async () => {
    const { host, dialog } = await mount("open");
    await host.updateComplete;
    dialog.close();
    expect(host.open).toBe(false);

    host.open = true;
    await host.updateComplete;
    host.addEventListener(KBeforeOffEvent.type, (e) => e.preventDefault());
    dialog.close();
    await host.updateComplete;
    expect(host.open).toBe(true);
    expect(dialog.open).toBe(true);
});

test("passive fires the request and leaves open to the owner", async () => {
    const { host, dialog } = await mount("open dismissible data-k-passive");
    await host.updateComplete;
    const seen = listen(host);

    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    expect(host.open).toBe(true);
    expect(seen).toEqual(["k:before:off"]);
});

test("while open it stops the page from scrolling, until the last open dialog closes", async () => {
    document.body.innerHTML = "<k-dialog></k-dialog><k-dialog></k-dialog>";
    const [first, second] = [...document.querySelectorAll<KDialog>("k-dialog")] as [KDialog, KDialog];
    await Promise.all([first.updateComplete, second.updateComplete]);

    first.open = true;
    second.open = true;
    await Promise.all([first.updateComplete, second.updateComplete]);
    expect(document.documentElement.style.overflowY).toBe("hidden");

    first.open = false;
    await first.updateComplete;
    expect(document.documentElement.style.overflowY).toBe("hidden");

    second.open = false;
    await second.updateComplete;
    expect(document.documentElement.style.overflowY).toBe("");
});

test("it lets go of the scroll when it is removed while open", async () => {
    const { host } = await mount("open");
    await host.updateComplete;
    expect(document.documentElement.style.overflowY).toBe("hidden");
    host.remove();
    expect(document.documentElement.style.overflowY).toBe("");
});
