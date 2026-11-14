import { ContextProvider, createContext } from "@lit/context";
import { KAfterValidateEvent } from "../events/common.ts";
import type { KallistoFormControl } from "./control.ts";

/** Whether the control that surrounds a native element, which does the validating, has something to report. */
export interface ValidationInfo {
    invalid: boolean;
}

/** The Context Protocol key a control that wraps another one provides, and the control inside asks for. */
export const VALIDATION_CONTEXT = createContext<ValidationInfo>("kallisto-validation");

/** For a control made of another control: tells the one inside it whether it is invalid, as the outer one decides. */
export function provideValidation(control: KallistoFormControl) {
    const provider = new ContextProvider(control, { context: VALIDATION_CONTEXT, initialValue: { invalid: false } });
    function update() {
        const invalid = control.reportedProblems.length > 0;
        if (invalid !== provider.value.invalid) provider.setValue({ invalid });
    }
    control.addEventListener(KAfterValidateEvent.type, update);
}
