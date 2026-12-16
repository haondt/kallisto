import { beforeEach, expect, test } from "bun:test";
import "../../src/components/cron-control/cron-control.ts";
import "../../src/components/text-control/text-control.ts";
import "../../src/components/status/status.ts";
import type { KStatus } from "../../src/components/status/status.ts";
import type { KTextControl } from "../../src/components/text-control/text-control.ts";
import { KTriggerStatusEvent } from "../../src/core/events/common.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(markup: string) {
    document.body.innerHTML = markup;
    const control = document.body.firstElementChild as KTextControl;
    await control.updateComplete;
    return control;
}

// Whether each event heard, on the control and then on the body, came from the control. Compared as booleans so that
// a failing test doesn't print the elements.
function recordWhetherStatusEventsCameFrom(control: HTMLElement, type: string) {
    const fromControl: boolean[] = [];
    document.body.addEventListener(type, (e) => fromControl.push((e as CustomEvent).detail.source === control));
    control.addEventListener(type, (e) => fromControl.push((e as CustomEvent).detail.source === control));
    return fromControl;
}

// The status is made when the control is first asked for one, and it takes the request in the update after that.
async function settle(...controls: KTextControl[]) {
    for (const control of controls) await control.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));
}

test("a control has no k-status until it is given a status", async () => {
    const control = await mount(`<k-text-control></k-text-control>`);

    expect(control.shadowRoot!.querySelector("k-status")).toBeNull();
});

test("a k:trigger:status event sent to a control sets its status through one k:before:status and one k:after:status", async () => {
    const control = await mount(`<k-text-control></k-text-control>`);
    const requests = recordWhetherStatusEventsCameFrom(control, "k:before:status");
    const changes = recordWhetherStatusEventsCameFrom(control, "k:after:status");

    control.dispatchEvent(new KTriggerStatusEvent(null, { state: "danger" }));
    await settle(control);

    expect(requests).toEqual([true, true]);
    expect(changes).toEqual([true, true]);
    expect(control.shadowRoot!.querySelector<KStatus>("k-status")!.state).toBe("danger");
});

test("cancelling k:before:status keeps the control's status empty", async () => {
    const control = await mount(`<k-text-control></k-text-control>`);
    control.addEventListener("k:before:status", (e) => e.preventDefault());

    control.dispatchEvent(new KTriggerStatusEvent(null, { state: "danger" }));
    await settle(control);

    expect(control.shadowRoot!.querySelector<KStatus>("k-status")?.state).toBe("");
});

test("a passive control fires the request event and its status stays empty", async () => {
    const control = await mount(`<k-text-control data-k-passive></k-text-control>`);
    const requests = recordWhetherStatusEventsCameFrom(control, "k:before:status");
    const changes = recordWhetherStatusEventsCameFrom(control, "k:after:status");

    control.dispatchEvent(new KTriggerStatusEvent(null, { state: "danger" }));
    await settle(control);

    expect(requests).toEqual([true, true]);
    expect(changes).toEqual([]);
    expect(control.shadowRoot!.querySelector<KStatus>("k-status")?.state).toBe("");
});

test("a control that shows its status in a control inside it fires only its own status events", async () => {
    const control = await mount(`<k-cron-control></k-cron-control>`);
    const inner = control.shadowRoot!.querySelector<KTextControl>("k-text-control")!;
    await inner.updateComplete;
    const requests = recordWhetherStatusEventsCameFrom(control, "k:before:status");
    const changes = recordWhetherStatusEventsCameFrom(control, "k:after:status");

    control.dispatchEvent(new KTriggerStatusEvent(null, { state: "danger" }));
    await settle(control, inner);

    expect(requests).toEqual([true, true]);
    expect(changes).toEqual([true, true]);
    expect(inner.shadowRoot!.querySelector<KStatus>("k-status")!.state).toBe("danger");
});
