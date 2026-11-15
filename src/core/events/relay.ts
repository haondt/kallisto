import type { KallistoElement } from "../base/element.ts";
import { KTriggerOffEvent, KTriggerOnEvent, KTriggerToggleEvent } from "./common.ts";

/** Sends the `k:trigger:*` events that reach `host` on to another element, which answers them. */
export function relayTriggerEvents(host: KallistoElement, getRecipient: () => Element | null) {
    for (const Trigger of [KTriggerOnEvent, KTriggerOffEvent, KTriggerToggleEvent])
        host.addTriggerListener(Trigger.type, (e) => {
            // The event sent on is composed, so the host hears it too, as itself. Only the one sent to the host is relayed.
            if (e.composedPath()[0] !== host) return;
            getRecipient()?.dispatchEvent(new Trigger(host));
        });
}
