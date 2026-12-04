import { createContext } from "../../core/context.ts";

/** What a `k-page` tells the sidebar in its sidebar slot about itself. */
export interface PageInfo {
    /** The page asks for its sidebar to be narrowed to a rail of icons. */
    rail: boolean;
}

/** What a `k-page` offers and a `k-sidebar` asks for. It is `null` where no page is around. */
export const PAGE_CONTEXT = createContext<PageInfo | null>("kallisto-page", null);
