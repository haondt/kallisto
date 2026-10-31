import { ContextRoot } from "@lit/context";

// An element upgraded before the element that provides its context is defined would never be answered. The root keeps
// those requests and sends them again when a provider appears. Import this wherever a context is consumed.
new ContextRoot().attach(document.documentElement);
