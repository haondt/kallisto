// Prism's core installs itself as the global `Prism` (`window.Prism` / `global.Prism`), which the language scripts load into.
// A global `Prism` the page already has is replaced.
//
// `manual` keeps Prism from highlighting every `code[class*="some-language"]` in the page on load, so only Kallisto's
// components are highlighted. It is set by prism-before.ts, which is evaluated before the core.
import "./prism-before.ts";
import PrismCore from "prismjs/components/prism-core.js";
import { KCodePrismEvent } from "../events/code.ts";

export const Prism = PrismCore;

if (typeof document !== "undefined") document.dispatchEvent(new KCodePrismEvent(null));
