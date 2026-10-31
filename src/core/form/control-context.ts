import { createContext } from "@lit/context";

/** What a control is told about itself by whatever surrounds it, such as a `k-field`. */
export interface ControlInfo {
    label: string;
    description: string;
    /** The control looks like the text around it. */
    seamless: boolean;
}

/** The Context Protocol key a provider offers and a control asks for: https://github.com/webcomponents-cg/community-protocols */
export const CONTROL_CONTEXT = createContext<ControlInfo>("kallisto-control");
