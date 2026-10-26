// Loading prism-core.js sets the global `Prism` instance (`window.Prism` / `global.Prism`). In case the host app is
// already using Prism, Kallisto loads its own copy by first saving any existing `Prism` elsewhere (prism-before.ts),
// loading Prism, importing the `PrismCore` (which is also the new global instance), and swapping the existing `Prism` back in
// (or clearing out the spot if no global `Prism` existed in the first place).
//
// With it's own copy of Prism, Kallisto sets `Prism.manual = true`, which prevents it from running on every single `code[class*="some-language"]`
// in the page on the page load, allowing us to target it only on Kallisto components.
import "./prism-before.ts";
import PrismCore from "prismjs/components/prism-core.js";
import { saved } from "./prism-before.ts";

export const Prism = PrismCore;

(Prism as { manual?: boolean }).manual = true;

const g = globalThis as { Prism?: unknown };
if (saved.had) g.Prism = saved.value;
else delete g.Prism;
