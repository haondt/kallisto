// Named media conditions. In CSS under src/styles: `@media screen and (-k-breakpoint: lte-s)`.
// In TypeScript: `window.matchMedia(`screen and ${breakpoints["lte-s"]}`)`.
// `mobile` and `desktop` are exact complements, for a component's sizing toggle with two levels (`indent:mobile`).
const MOBILE = "(max-width: 1024px)";
const DESKTOP = "(min-width: 1025px)";

export const BREAKPOINTS = {
    "lte-s": "(max-width: 768px)",
    "lte-m": MOBILE,
    "lte-l": "(max-width: 1200px)",
    "gte-m": "(min-width: 769px)",
    "gte-l": DESKTOP,
    "gte-xl": "(min-width: 1201px)",
    mobile: MOBILE,
    desktop: DESKTOP,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;
