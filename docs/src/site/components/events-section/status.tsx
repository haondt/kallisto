import { KAfterStatusEvent, KBeforeStatusEvent, KTriggerStatusEvent } from "../../../../../src/core/events/common.ts";
import type { EventCatalog, EventDescriptor, EventOverrides } from "./catalog.ts";

const STATUS_CLASSES = [KTriggerStatusEvent, KBeforeStatusEvent, KAfterStatusEvent];
const STATUS_FAMILIES = { status: STATUS_CLASSES } as const;

type StatusClass = (typeof STATUS_CLASSES)[number];

/** The status events: the class of one, `{ event, ...overrides }`, or `{ family: "status", ...overrides }` for all three. */
export type StatusEntry =
    | StatusClass
    | ({ event: StatusClass } & EventOverrides)
    | ({ family: keyof typeof STATUS_FAMILIES } & EventOverrides);

const DESCRIPTORS: Record<string, EventDescriptor> = {
    [KTriggerStatusEvent.type]: {
        name: KTriggerStatusEvent.type,
        detail: [
            { name: "state", description: "The status to show" },
            {
                name: "color",
                description: "The symbol's color, which overrides the color of the state",
            },
            { name: "message", description: "The text of the status tooltip" },
        ],
        description: (
            <>
                Tells the component to update its status. <k-code>""</k-code> clears, <k-code>null</k-code> or omitted
                fields no-op.
            </>
        ),
    },
    [KBeforeStatusEvent.type]: {
        name: KBeforeStatusEvent.type,
        detail: [
            { name: "state", description: "The incoming state" },
            { name: "color", description: "The incoming color override" },
            { name: "message", description: "The incoming message" },
        ],
        cancelEffect: "Keeps the status as it is.",
        description: <>Fires before the status is changed.</>,
    },
    [KAfterStatusEvent.type]: {
        name: KAfterStatusEvent.type,
        detail: [
            { name: "state", description: "The current state" },
            { name: "color", description: "The current color override" },
            { name: "message", description: "The current message" },
        ],
        description: `Fires after the status changes.`,
    },
};

export const STATUS_CATALOG = {
    classes: STATUS_CLASSES,
    families: STATUS_FAMILIES,
    describe(type) {
        return DESCRIPTORS[type]!;
    },
} satisfies EventCatalog;
