import { createContext } from "../../core/context.ts";

/** What a `k-sidebar` tells the items and sections inside it about itself. */
export interface SidebarInfo {
    /** The sidebar is narrowed to a rail of icons. */
    rail: boolean;
    /** The only participant that stays active. */
    lastActivatedId: string | null;
}

/** What a `k-sidebar` offers and its items and sections ask for. */
export const SIDEBAR_CONTEXT = createContext<SidebarInfo>("kallisto-sidebar", { rail: false, lastActivatedId: null });
