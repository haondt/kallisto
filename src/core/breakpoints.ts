// Named media conditions. In CSS under src/styles: `@media screen and (-k-breakpoint: lte-s)`.
// In TypeScript: `window.matchMedia(`screen and ${breakpoints["lte-s"]}`)`.
export const breakpoints = {
    "lte-s": "(max-width: 768px)",
    "lte-m": "(max-width: 1024px)",
    "lte-l": "(max-width: 1200px)",
    "gte-m": "(min-width: 769px)",
    "gte-l": "(min-width: 1025px)",
    "gte-xl": "(min-width: 1201px)",
} as const;

export type Breakpoint = keyof typeof breakpoints;
