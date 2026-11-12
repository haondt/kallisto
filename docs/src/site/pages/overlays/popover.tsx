import { url } from "../../../config.ts";
import { AttributesSection } from "../../components/attributes-section.tsx";
import { ComponentTitle } from "../../components/component-title.tsx";
import { Demo } from "../../components/demo.tsx";
import { EventsSection } from "../../components/events-section.tsx";
import { ImportSection } from "../../components/import-section.tsx";
import { PartsSection } from "../../components/parts-section.tsx";
import { PassiveSection } from "../../components/passive-section.tsx";
import { SlotsSection } from "../../components/slots-section.tsx";
import { VariablesSection } from "../../components/variables-section.tsx";
import { Layout } from "../../layout.tsx";

const TOGGLE_POPOVER = "this.parentElement.open = !this.parentElement.open";
const OVERFLOWS = [
    ["clamp", "Stays inside the scroll container, even if it covers the anchor."],
    ["clip", "Is cut off by the scroll container."],
    [
        "flip",
        "Moves to the opposite side when the initial side runs out of room, or is clipped if neither side has room.",
    ],
    ["visible", "Is shown over the scroll container."],
    ["flip-visible", "Like flip, but shows over the scroll container if neither side has room."],
] as const;

export default function Popover() {
    return (
        <Layout title="k-popover" path="/overlays/popover">
            <k-frame flex="column" gap="panel">
                <ComponentTitle component="popover">
                    <p>
                        A floating surface shown next to an element and drawn above everything else, so no ancestor
                        clips it. It is shown while <k-code>[open]</k-code>, and the default slot provides the content.
                    </p>
                </ComponentTitle>

                <Demo>{`
                    <k-popover overflow="visible" placement="top">
                        <span slot="anchor" onpointerenter="this.parentElement.open = true" onpointerleave="this.parentElement.open = false" style="cursor: pointer;">Hover me!</span>
                        <p class="fg-primary">Popover</p>
                    </k-popover>
                `}</Demo>

                <ImportSection component="popover" />
                <AttributesSection
                    attributes={[
                        {
                            name: "open",
                            description: "Whether the popover is showing",
                        },
                        {
                            name: "placement",
                            values: ["top", "bottom", "start", "end"],
                            default: "bottom",
                            description: "Which side of the anchor it sits on",
                        },
                        {
                            name: "align",
                            values: ["start", "center", "end"],
                            default: "start",
                            description: "Which edge of the anchor it lines up with",
                        },
                        {
                            name: "anchor",
                            description: (
                                <>
                                    A selector for the one element it sits next to, in place of the element in the{" "}
                                    <k-code>anchor</k-code> slot. See{" "}
                                    <a href={url("concepts/selecting-elements")}>Selecting elements</a> for the keywords
                                    it can start with
                                </>
                            ),
                        },
                        {
                            name: "overflow",
                            values: OVERFLOWS.map(([value]) => value),
                            default: "clamp",
                            description: "What happens when the anchor's scroll container would cover part of it",
                        },
                        {
                            name: "closeonscroll",
                            description:
                                "Closes the popover when the window or a scroll container of the anchor scrolls",
                        },
                        {
                            name: "nofade",
                            description: "Turns off the soft fade around the surface",
                        },
                    ]}
                />

                <SlotsSection
                    slots={[
                        { name: "anchor", description: "The element it sits next to" },
                        { description: "The content" },
                    ]}
                />

                <PartsSection parts={[{ name: "surface", description: "The floating surface" }]} />

                <k-section label="Usage" indent:desktop flex="column" gap="card">
                    <k-section label="Opening and closing" gap="card" flex="column">
                        <p>
                            The popover shows while <k-code>[open]</k-code> is set, and is hidden while its anchor is
                            scrolled out of view.
                        </p>
                        <Demo>{`
                            <k-popover class="fg-primary">
                                <k-button slot="anchor" variant="border" onclick="${TOGGLE_POPOVER}">Toggle</k-button>
                                Open
                            </k-popover>
                        `}</Demo>
                    </k-section>
                    <k-section label="Placement and alignment" gap="card" flex="column">
                        <p>
                            Each combination of <k-code>[placement]</k-code> and <k-code>[align]</k-code> puts the
                            popover in a different spot around its anchor.
                        </p>
                        <Demo>{`
                            <k-table variant="grid:borderless" maxwidth="shrink">
                                <k-thead>
                                    <k-tr>
                                        <k-th></k-th>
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
                                            <k-popover class="fg-primary" overflow="visible" placement="${placement}" align="${align}">
                                                <k-button slot="anchor" variant="border" onclick="${TOGGLE_POPOVER}">Open</k-button>
                                                Popover
                                            </k-popover>
                                        </k-td>`,
                                            )
                                            .join(`\n${" ".repeat(40)}`)}
                                    </k-tr>`,
                                        )
                                        .join(`\n${" ".repeat(36)}`)}
                                </k-tbody>
                            </k-table>
                        `}</Demo>
                    </k-section>
                    <k-section label="Overflow" gap="card" flex="column">
                        <p>
                            <k-code>[overflow]</k-code> sets what happens when the anchor's scroll container would cover
                            the popover. Each box here is a scroll container, with a <k-code>top</k-code> popover.
                        </p>
                        <Demo>{`
                            <k-table variant="table:borderless" maxwidth="shrink">
                                <k-thead>
                                    <k-tr>
                                        <k-th></k-th>
                                        <k-th>Room above</k-th>
                                        <k-th>Room below</k-th>
                                        <k-th>No room</k-th>
                                        <k-th grow style="min-width: 16rem;">Effect</k-th>
                                    </k-tr>
                                </k-thead>
                                <k-tbody>
                                    ${OVERFLOWS.map(
                                        ([overflow, effect]) => `<k-tr>
                                        <k-td><k-code>${overflow}</k-code></k-td>
                                        ${[
                                            [8, "3rem"],
                                            [8, "1rem"],
                                            [3, "0"],
                                        ]
                                            .map(
                                                ([height, padding]) => `<k-td class="py-card">
                                            <div class="border radius overflow-auto" style="box-sizing: border-box; height: ${height}rem; padding-top: ${padding}; width: 9rem">
                                                <k-popover class="fg-primary" open placement="top" overflow="${overflow}">
                                                    <k-button slot="anchor" variant="border">Anchor</k-button>
                                                    Popover
                                                </k-popover>
                                            </div>
                                        </k-td>`,
                                            )
                                            .join(`\n${" ".repeat(40)}`)}
                                        <k-td>${effect}</k-td>
                                    </k-tr>`,
                                    ).join(`\n${" ".repeat(36)}`)}
                                </k-tbody>
                            </k-table>
                        `}</Demo>
                    </k-section>
                    <k-section label="Anchoring" gap="card" flex="column">
                        <p>
                            A popover sits next to the element in its <k-code>anchor</k-code> slot, as in the demos
                            above. Set <k-code>[anchor]</k-code> to a selector that matches exactly one element to
                            anchor it to an element elsewhere, in script to the element itself, or to an extended
                            selector that searches from the popover. A selector that finds none or several elements logs
                            a warning and is ignored.
                        </p>
                        <Demo>{`
                            <k-button id="popover-demo-selector" variant="border" onclick="document.getElementById('popover-demo-selected').open = true">Selector</k-button>
                            <k-popover class="fg-primary" id="popover-demo-selected" anchor="#popover-demo-selector">Anchored by selector</k-popover>
                        `}</Demo>
                        <Demo>{`
                            <k-button variant="border" onclick="this.nextElementSibling.open = true">Keyword</k-button>
                            <k-popover class="fg-primary" anchor="previous k-button">Anchored by keyword</k-popover>
                        `}</Demo>
                        <Demo>{`
                            <k-button id="popover-demo-script" variant="border" onclick="document.getElementById('popover-demo-scripted').open = true">Script</k-button>
                            <k-popover class="fg-primary" id="popover-demo-scripted">Anchored by script</k-popover>
                            <script>
                                document.getElementById("popover-demo-scripted").anchor = document.getElementById("popover-demo-script");
                            </script>
                        `}</Demo>
                    </k-section>
                </k-section>

                <EventsSection
                    events={[
                        {
                            name: "k:before:off",
                            detail: [
                                {
                                    name: "reason",
                                    description: (
                                        <>
                                            What asked for it, such as <k-code>"scroll"</k-code> when a scroll closed
                                            it, or <k-code>null</k-code> when no reason was given
                                        </>
                                    ),
                                },
                            ],
                            cancelEffect: "Keeps the popover showing.",
                            description: (
                                <>
                                    Fires when the window or a scroll container of the anchor scrolls, before a{" "}
                                    <k-code>[closeonscroll]</k-code> popover hides.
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
                                            What asked for it, such as <k-code>"scroll"</k-code> when a scroll closed
                                            it, or <k-code>null</k-code> when no reason was given
                                        </>
                                    ),
                                },
                            ],
                            description: (
                                <>
                                    Fires after a <k-code>[closeonscroll]</k-code> popover has hidden itself.
                                </>
                            ),
                        },
                    ]}
                />

                <PassiveSection
                    behaviors={[
                        {
                            active: (
                                <>
                                    With <k-code>[closeonscroll]</k-code>, a scroll fires <k-code>k:before:off</k-code>,
                                    removes <k-code>[open]</k-code> and fires <k-code>k:after:off</k-code>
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

                <VariablesSection component="popover" />
            </k-frame>
        </Layout>
    );
}
