// Evaluated before Prism's core, to remember the page's own global `Prism`.
const g = globalThis as { Prism?: unknown };

export const saved = { had: "Prism" in g, value: g.Prism };
