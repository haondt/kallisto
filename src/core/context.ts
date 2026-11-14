import { ContextRoot } from "@lit/context";

// An element upgraded before the element that provides its context is defined would never be answered. The root keeps
// those requests and sends them again when a provider appears. Import this wherever a context is consumed.
// The base element consumes a context, and the docs build reads the components' styles, which import it, with no document.
if (typeof document !== "undefined") new ContextRoot().attach(document.documentElement);
