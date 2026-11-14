import { ContextConsumer } from "@lit/context";
import type { ReactiveControllerHost } from "lit";
import "../context.ts";
import { KAfterValidateEvent } from "../events/common.ts";
import type { KallistoFormControl } from "./control.ts";
import { CONTROL_CONTEXT } from "./control-context.ts";
import { CONTROL_STATES } from "./control-states.ts";
import { VALIDATION_CONTEXT } from "./validation-context.ts";

/**
 * Bind aria attributes on a control: populate `aria-label`, `aria-description`, and `aria-invalid` from the
 * relevant contexts. Reapply these on `k:after:validate` events.
 *
 * @param includeLabel whether or not to manage the `aria-label` attribute.
 */
export function bindAriaToContext(
    control: KallistoFormControl,
    target: () => Element | null,
    includeLabel?: () => boolean,
) {
    const applied = new Set<string>();
    const controlCtx = new ContextConsumer(control, {
        context: CONTROL_CONTEXT,
        subscribe: true,
        callback: () => apply(),
    });
    const validationCtx = new ContextConsumer(control, {
        context: VALIDATION_CONTEXT,
        subscribe: true,
        callback: () => apply(),
    });
    function apply() {
        const element = target();
        if (!element) return;
        const values = {
            "aria-label": includeLabel?.() === false ? "" : controlCtx.value?.label,
            "aria-description": controlCtx.value?.description,
            "aria-invalid": control.reportedProblems.length || validationCtx.value?.invalid ? "true" : "",
        };
        for (const [name, value] of Object.entries(values)) {
            if (value) {
                element.setAttribute(name, value);
                applied.add(name);
            } else if (applied.delete(name)) {
                element.removeAttribute(name);
            }
        }
    }
    control.addController({ hostUpdated: apply });
    control.addEventListener(KAfterValidateEvent.type, apply);
}

/**
 * Bind `seamless` state on a control: populate `CustomStateSet -> 'seamless'` based on the `controlContext`.
 */
export function bindSeamlessToContext(
    host: ReactiveControllerHost & HTMLElement,
    states: () => CustomStateSet | undefined,
) {
    return new ContextConsumer(host, {
        context: CONTROL_CONTEXT,
        subscribe: true,
        callback: (info) =>
            info.seamless ? states()?.add(CONTROL_STATES.seamless) : states()?.delete(CONTROL_STATES.seamless),
    });
}
