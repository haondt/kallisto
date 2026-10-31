// Replaces `(-k-breakpoint: name)` inside @media queries with the condition from src/core/responsive/breakpoints.ts.
import { BREAKPOINTS, type Breakpoint } from "../../src/core/responsive/breakpoints.ts";

export function withBreakpoints(css: string): string {
    return css.replace(/@media[^{;]*/g, (query) =>
        query.replace(/\(-k-breakpoint:\s*([a-z0-9-]+)\s*\)/g, (_, name: string) => {
            const condition = BREAKPOINTS[name as Breakpoint];
            if (!condition)
                throw new Error(`Unknown breakpoint "${name}". Known: ${Object.keys(BREAKPOINTS).join(", ")}`);
            return condition;
        }),
    );
}
