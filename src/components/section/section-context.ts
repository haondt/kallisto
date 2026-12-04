import { createContext } from "../../core/context.ts";

export interface SectionInfo {
    path: string[];
}

export const SECTION_CONTEXT = createContext<SectionInfo>("kallisto-section", { path: [] });
