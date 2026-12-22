import type { AttributeSpec } from "./attribute.ts";

export interface ComponentSpec {
    tag: string;
    attributes: Record<string, AttributeSpec>;
}

export function defineComponentSpec<const Spec extends ComponentSpec>(spec: Spec): Spec {
    return spec;
}
