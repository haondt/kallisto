import { BUTTON_SPEC } from "./components/button/button.spec.ts";
import { BUTTONS_SPEC } from "./components/buttons/buttons.spec.ts";
import { FRAME_LITE_SPEC, FRAME_SPEC } from "./components/frame/frame.spec.ts";
import { TOAST_SPEC } from "./components/toast/toast.spec.ts";
import { TOASTS_SPEC } from "./components/toasts/toasts.spec.ts";
import type { ComponentSpec } from "./core/spec/define.ts";

export type {
    AttributeSpec,
    BooleanAttributeSpec,
    CustomAttributeSpec,
    EnumerationAttributeSpec,
    NonNegativeIntegerAttributeSpec,
    TextAttributeSpec,
    TimespanAttributeSpec,
} from "./core/spec/attribute.ts";
export type { ComponentSpec } from "./core/spec/define.ts";
export type { RichText } from "./core/spec/rich-text.ts";

export const COMPONENT_SPECS: Readonly<Record<string, ComponentSpec>> = {
    button: BUTTON_SPEC,
    buttons: BUTTONS_SPEC,
    frame: FRAME_SPEC,
    "lite-frame": FRAME_LITE_SPEC,
    toast: TOAST_SPEC,
    toasts: TOASTS_SPEC,
};
