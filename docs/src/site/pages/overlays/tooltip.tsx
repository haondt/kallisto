import { url } from "../../../config.ts";
import { AttributesSection } from "../../components/attributes-section.tsx";
import { ComponentTitle } from "../../components/component-title.tsx";
import { Demo } from "../../components/demo.tsx";
import { EventsSection } from "../../components/events-section.tsx";
import { ImportSection } from "../../components/import-section.tsx";
import { PartsSection } from "../../components/parts-section.tsx";
import { PassiveSection } from "../../components/passive-section.tsx";
import { SlotsSection } from "../../components/slots-section.tsx";
import { UsageSection } from "../../components/usage-section.tsx";
import { VariablesSection } from "../../components/variables-section.tsx";
import { renderMatrixCorner } from "../../helpers/render-matrix-corner.ts";
import { Layout } from "../../layout.tsx";

export default function Tooltip() {
    return (
        <Layout title="k-tooltip" path="/overlays/tooltip">
            <ComponentTitle component="tooltip">
                <p>
                    A label that shows when the mouse rests on, a touch lands on, or the keyboard focuses, its anchor.
                </p>
            </ComponentTitle>

            <Demo>{`
                <k-tooltip noflip text="Tooltip full of helpful info">
                    <k-icon class="clickable" slot="anchor" name="info"></k-icon>
                </k-tooltip>
            `}</Demo>

            <ImportSection component="tooltip" />
            <AttributesSection
                attributes={[
                    {
                        name: "text",
                        description: "The label, in place of the default slot",
                    },
                    {
                        name: "placement",
                        values: ["top", "bottom", "start", "end"],
                        default: "top",
                        description: "Which side of the anchor it sits on",
                    },
                    {
                        name: "align",
                        values: ["start", "center", "end"],
                        default: "center",
                        description: "Which edge of the anchor it lines up with",
                    },
                    {
                        name: "anchor",
                        description: (
                            <>
                                Extended CSS selector for the element it sits next to. See{" "}
                                <a href={url("concepts/selecting-elements")}>Selecting elements</a>
                            </>
                        ),
                    },
                    {
                        name: "noflip",
                        description:
                            "Prevent the tooltip from flipping to the other side of the anchor when it runs out of space",
                    },
                    {
                        name: "open",
                        description: "Whether the tooltip is showing",
                    },
                    {
                        name: "instant",
                        description: "Show the tooltip immediately, with no delay",
                    },
                ]}
            />

            <SlotsSection
                slots={[
                    { name: "anchor", description: "The element to watch and sit next to" },
                    {
                        description: (
                            <>
                                The label, in place of <k-code>[text]</k-code>
                            </>
                        ),
                    },
                ]}
            />

            <PartsSection parts={[]} />

            <UsageSection>
                <k-section label="Text and content" link:path gap="card" flex="column">
                    <p>
                        Set <k-code>[text]</k-code> for a plain label, or the default slot for rich content.
                    </p>
                    <Demo>{`
                        <k-frame flex="row" gap="line">
                            <k-tooltip instant noflip text="A plain label">
                                <k-button slot="anchor" variant="ghost">Text content</k-button>
                            </k-tooltip>
                            <k-tooltip instant noflip>
                                <k-button slot="anchor" variant="ghost">Rich content</k-button>
                                A label with <b class="fg-primary">markup</b>
                            </k-tooltip>
                        </k-frame>
                    `}</Demo>
                </k-section>
                <k-section label="Placement and alignment" link:path gap="card" flex="column">
                    <p>
                        Each combination of <k-code>[placement]</k-code> and <k-code>[align]</k-code> puts the tooltip
                        in a different spot around its anchor.
                    </p>
                    <Demo>{`
                        <k-table variant="grid:borderless" maxwidth="shrink">
                            <k-thead>
                                <k-tr>
                                    ${renderMatrixCorner("align", "placement", 36)}
                                    <k-th><k-code>start</k-code></k-th>
                                    <k-th><k-code>center</k-code></k-th>
                                    <k-th><k-code>end</k-code></k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                ${["top", "bottom", "start", "end"]
                                    .map(
                                        (placement) => `<k-tr>
                                    <k-td><k-code>${placement}</k-code></k-td>
                                    ${["start", "center", "end"]
                                        .map(
                                            (align) => `<k-td>
                                        <k-tooltip instant noflip placement="${placement}" align="${align}">
                                            <k-button slot="anchor" variant="border">Hover</k-button>
                                            <p class="p-panel">Tooltip</p>
                                        </k-tooltip>
                                    </k-td>`,
                                        )
                                        .join(`\n${" ".repeat(36)}`)}
                                </k-tr>`,
                                    )
                                    .join(`\n${" ".repeat(32)}`)}
                            </k-tbody>
                        </k-table>
                    `}</Demo>
                </k-section>
                <k-section label="Showing immediately" link:path gap="card" flex="column">
                    <p>
                        A tooltip waits for a delay before it shows on hover. Set <k-code>[instant]</k-code> to show it
                        straight away.
                    </p>
                    <Demo>{`
                        <k-frame flex="row" gap="card">
                            <k-tooltip noflip text="Shows after the delay">
                                <k-button slot="anchor" variant="ghost">Delayed</k-button>
                            </k-tooltip>
                            <k-tooltip noflip instant text="Shows right away">
                                <k-button slot="anchor" variant="ghost">Instant</k-button>
                            </k-tooltip>
                        </k-frame>
                    `}</Demo>
                </k-section>
                <k-section label="Anchoring" link:path gap="card" flex="column">
                    <p>
                        The <k-code>anchor</k-code> slot and <k-code>[anchor]</k-code> attribute point to the element
                        the tooltip is bound to. See{" "}
                        <a href={url("overlays/popover#usage_anchoring")}>
                            <k-code safe>{"<k-popover>"}</k-code> Anchoring
                        </a>
                        .
                    </p>
                </k-section>
            </UsageSection>

            <EventsSection
                events={[
                    {
                        name: "k:before:on",
                        cancelEffect: "Keeps the tooltip hidden.",
                        description: (
                            <>
                                Fires when the mouse rests on the anchor, the keyboard focuses it, or a{" "}
                                <k-code>k:trigger:on</k-code> or <k-code>k:trigger:toggle</k-code> event reaches the
                                tooltip, before the tooltip shows.
                            </>
                        ),
                    },
                    {
                        name: "k:after:on",
                        description: "Fires after the tooltip has shown itself.",
                    },
                    {
                        name: "k:before:off",
                        detail: [
                            {
                                name: "reason",
                                description: (
                                    <>
                                        What asked for it, such as <k-code>"scroll"</k-code> when a scroll closed it, or{" "}
                                        <k-code>null</k-code> when no reason was given
                                    </>
                                ),
                            },
                        ],
                        cancelEffect: "Keeps the tooltip showing.",
                        description: (
                            <>
                                Fires when the mouse or the focus leaves the anchor, Escape is pressed, a press lands
                                outside, a scroll happens, or a <k-code>k:trigger:off</k-code> or{" "}
                                <k-code>k:trigger:toggle</k-code> event reaches the tooltip, before the tooltip hides.
                            </>
                        ),
                    },
                    {
                        name: "k:after:off",
                        detail: [
                            {
                                name: "reason",
                                description: (
                                    <>
                                        What asked for it, such as <k-code>"scroll"</k-code> when a scroll closed it, or{" "}
                                        <k-code>null</k-code> when no reason was given
                                    </>
                                ),
                            },
                        ],
                        description: "Fires after the tooltip has hidden itself.",
                    },
                    {
                        name: "k:trigger:on",
                        description: (
                            <>
                                Sent to the tooltip, shows it, through <k-code>k:before:on</k-code> and{" "}
                                <k-code>k:after:on</k-code>.
                            </>
                        ),
                    },
                    {
                        name: "k:trigger:off",
                        description: (
                            <>
                                Sent to the tooltip, hides it, through <k-code>k:before:off</k-code> and{" "}
                                <k-code>k:after:off</k-code>.
                            </>
                        ),
                    },
                    {
                        name: "k:trigger:toggle",
                        description: "Sent to the tooltip, shows it if it is hidden and hides it if it is showing.",
                    },
                ]}
            />

            <PassiveSection
                behaviors={[
                    {
                        active: (
                            <>
                                A <k-code>k:trigger:on</k-code>, <k-code>k:trigger:off</k-code> or{" "}
                                <k-code>k:trigger:toggle</k-code> event sent to the tooltip shows or hides it
                            </>
                        ),
                        passive: (
                            <>
                                Fires <k-code>k:before:on</k-code> or <k-code>k:before:off</k-code> only
                            </>
                        ),
                    },
                    {
                        active: (
                            <>
                                Hovering, touching or focusing the anchor fires <k-code>k:before:on</k-code>, sets{" "}
                                <k-code>[open]</k-code> and fires <k-code>k:after:on</k-code>
                            </>
                        ),
                        passive: (
                            <>
                                Fires <k-code>k:before:on</k-code> only
                            </>
                        ),
                    },
                    {
                        active: (
                            <>
                                Leaving the anchor, pressing outside it, pressing Escape or scrolling fires{" "}
                                <k-code>k:before:off</k-code>, removes <k-code>[open]</k-code> and fires{" "}
                                <k-code>k:after:off</k-code>
                            </>
                        ),
                        passive: (
                            <>
                                Fires <k-code>k:before:off</k-code> only
                            </>
                        ),
                    },
                ]}
            />

            <VariablesSection component="tooltip" />
        </Layout>
    );
}
