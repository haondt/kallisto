import { createContext } from "@lit/context";

export interface SectionInfo {
    path: string[];
}

export const SECTION_CONTEXT = createContext<SectionInfo>("kallisto-section");
