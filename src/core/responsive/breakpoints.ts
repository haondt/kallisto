// Named media conditions. In CSS under src/styles: `@media screen and (-k-breakpoint: lte-s)`.
// In TypeScript: `window.matchMedia(`screen and ${breakpoints["lte-s"]}`)`.
// `mobile` and `desktop` are exact complements, for a component's sizing toggle with two levels (`indent:mobile`).
const mobile = "(max-width: 1024px)";
const desktop = "(min-width: 1025px)";

export const breakpoints = {
    "lte-s": "(max-width: 768px)",
    "lte-m": mobile,
    "lte-l": "(max-width: 1200px)",
    "gte-m": "(min-width: 769px)",
    "gte-l": desktop,
    "gte-xl": "(min-width: 1201px)",
    mobile,
    desktop,
} as const;

export type Breakpoint = keyof typeof breakpoints;
