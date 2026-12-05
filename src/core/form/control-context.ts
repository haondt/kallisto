import { createContext } from "../context.ts";

/** What a control is told about itself by whatever surrounds it, such as a `k-field`. */
export interface ControlInfo {
    label: string;
    description: string;
    /** The control looks like the text around it. */
    seamless: boolean;
}

/** What a provider offers and a control asks for. */
export const CONTROL_CONTEXT = createContext<ControlInfo>("kallisto-control", {
    label: "",
    description: "",
    seamless: false,
});
