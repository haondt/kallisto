import { BUTTON_SPEC } from "./components/button/button.spec.ts";
import type { ComponentSpec } from "./core/spec/define.ts";

export type {
    AttributeSpec,
    BooleanAttributeSpec,
    EnumerationAttributeSpec,
    RichText,
    TextAttributeSpec,
    TimespanAttributeSpec,
} from "./core/spec/attribute.ts";
export type { ComponentSpec } from "./core/spec/define.ts";

export const COMPONENT_SPECS: readonly ComponentSpec[] = [BUTTON_SPEC];
