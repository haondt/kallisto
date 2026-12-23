import type { AttributeSpec } from "./attribute.ts";
import type { RichText } from "./rich-text.ts";

export interface ComponentSpec {
    tag: string;
    description: RichText;
    keywords: readonly string[];
    attributes: Record<string, AttributeSpec>;
}

export function defineComponentSpec<const Spec extends ComponentSpec>(spec: Spec): Spec {
    return spec;
}
