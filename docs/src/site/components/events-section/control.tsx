import { KAfterValidateEvent, KControlNoteEvent } from "../../../../../src/core/events/common.ts";
import type { EventCatalog, EventDescriptor, EventOverrides } from "./catalog.ts";
import { STATUS_CATALOG } from "./status.tsx";

const CHANGE_EVENT = { type: "change" } as const;
const CONTROL_CLASSES = [CHANGE_EVENT, KAfterValidateEvent, KControlNoteEvent];
const CONTROL_FAMILIES = { control: [...CONTROL_CLASSES, ...STATUS_CATALOG.classes] } as const;

type ControlClass = (typeof CONTROL_CLASSES)[number];

export type ControlEntry =
    | Exclude<ControlClass, typeof CHANGE_EVENT>
    | ({ event: ControlClass } & EventOverrides)
    | ({ family: keyof typeof CONTROL_FAMILIES } & EventOverrides);

const DESCRIPTORS: Record<string, EventDescriptor> = {
    [CHANGE_EVENT.type]: {
        name: CHANGE_EVENT.type,
        description: "Fires when the user commits the value. Proxies the native event.",
    },
    [KAfterValidateEvent.type]: {
        name: KAfterValidateEvent.type,
        detail: [
            { name: "valid", description: "Whether the value is valid" },
            { name: "reportedProblems", description: "The problems the control now shows" },
            { name: "requestsFocus", description: "Whether a form should focus the control" },
        ],
        description: "Fires when the control's shown validity changes.",
    },
    [KControlNoteEvent.type]: {
        name: KControlNoteEvent.type,
        detail: [{ name: "note", description: "The control's note." }],
        description: "Fires when the note changes.",
    },
};

export const CONTROL_CATALOG = {
    classes: CONTROL_CLASSES,
    families: CONTROL_FAMILIES,
    describe(type) {
        return DESCRIPTORS[type]!;
    },
} satisfies EventCatalog;
