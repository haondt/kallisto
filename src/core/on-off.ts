import type { KallistoElement } from "./base/element.ts";
import {
    KAfterOffEvent,
    KAfterOnEvent,
    KBeforeOffEvent,
    KBeforeOnEvent,
    KTriggerOffEvent,
    KTriggerOnEvent,
    KTriggerToggleEvent,
} from "./events/common.ts";

/** The events that ask something to turn on, turn off or toggle. */
export const ON_OFF_TRIGGER_EVENTS = [KTriggerOnEvent, KTriggerOffEvent, KTriggerToggleEvent] as const;

export interface OnOffStateOptions {
    isOn: () => boolean;
    setOn: (isOn: boolean) => void;
    /**
     * Runs first in every `turnOn`, `turnOff` and `toggle`, before the state is checked and before `k:before:*` fires, so
     * it runs even when nothing changes or a listener cancels. `toggle` runs it once, with the direction it picks.
     */
    beforeTurn?: (isTurningOn: boolean, reason: string | null) => void;
    /**
     * Runs once in every `turnOn`, `turnOff` and `toggle`, after `setOn` when the state changed and before `k:after:*`
     * fires. `didChange` is false when the state was already as asked, a listener cancelled, or the host is passive.
     */
    afterTurn?: (didChange: boolean, isTurningOn: boolean, reason: string | null) => void;
}

/**
 * The on and off state of a component, with the events the conventions give it: a cancelable `k:before:on` or
 * `k:before:off` through `shouldProceed`, then `setOn`, then `k:after:on` or `k:after:off`. It also answers the
 * `k:trigger:on`, `k:trigger:off` and `k:trigger:toggle` events sent to the host.
 */
export class OnOffStateController {
    #host: KallistoElement;
    #options: OnOffStateOptions;

    constructor(host: KallistoElement, options: OnOffStateOptions) {
        this.#host = host;
        this.#options = options;
        host.addDirectEventListener(KTriggerOnEvent.type, () => this.turnOn());
        host.addDirectEventListener(KTriggerOffEvent.type, () => this.turnOff());
        host.addDirectEventListener(KTriggerToggleEvent.type, () => this.toggle());
    }

    /** `reason` is a free-form string for what asked for it, which listeners read from the events. */
    turnOn(reason: string | null = null) {
        this.#turn(true, reason);
    }

    /** Like `turnOn`, with a `reason` for turning off. */
    turnOff(reason: string | null = null) {
        this.#turn(false, reason);
    }

    toggle() {
        if (this.#options.isOn()) this.turnOff();
        else this.turnOn();
    }

    #turn(isTurningOn: boolean, reason: string | null) {
        const { isOn, setOn, beforeTurn, afterTurn } = this.#options;
        beforeTurn?.(isTurningOn, reason);
        const request = isTurningOn ? new KBeforeOnEvent(this.#host, reason) : new KBeforeOffEvent(this.#host, reason);
        const didChange = isOn() !== isTurningOn && this.#host.shouldProceed(request);
        if (didChange) setOn(isTurningOn);
        afterTurn?.(didChange, isTurningOn, reason);
        if (!didChange) return;
        this.#host.dispatchEvent(
            isTurningOn ? new KAfterOnEvent(this.#host, reason) : new KAfterOffEvent(this.#host, reason),
        );
    }
}
