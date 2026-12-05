import type { ReactiveControllerHost } from "lit";
import { ContextProvider, createContext } from "../context.ts";
import { KAfterValidateEvent } from "../events/common.ts";

/** Whether the control that surrounds a native element, which does the validating, has something to report. */
export interface ValidationInfo {
    invalid: boolean;
}

/** What a control that wraps another one provides, and the control inside asks for. */
export const VALIDATION_CONTEXT = createContext<ValidationInfo>("kallisto-validation", { invalid: false });

/**
 * For a control made of another control: tells the one inside it whether it is invalid, as the outer one decides.
 * `hasProblems` is asked after each validation of the control.
 */
export function provideValidation(control: ReactiveControllerHost & HTMLElement, hasProblems: () => boolean) {
    const provider = new ContextProvider(control, VALIDATION_CONTEXT);
    function update() {
        const invalid = hasProblems();
        if (invalid !== provider.value.invalid) provider.publish({ invalid });
    }
    control.addEventListener(KAfterValidateEvent.type, update);
}
