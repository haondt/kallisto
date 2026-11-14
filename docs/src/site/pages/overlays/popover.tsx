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

const TOGGLE_POPOVER = "this.parentElement.open = !this.parentElement.open";
const FITS = [
    ["none", "Stays in place."],
    ["shift", "Slides along the placement axis."],
    ["flip", "Moves to the opposite side."],
] as const;
const OVERFLOWS = [
    ["clip", "Is cut off by the scroll container."],
    ["spill", "Is shown over the scroll container."],
    ["cover", "Stays inside the scroll container, even if it covers the anchor."],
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
                    <k-popover placement="top">
                        <span slot="anchor" onpointerenter="this.parentElement.open = true" onpointerleave="this.parentElement.open = false" style="cursor: pointer;">Hover me!</span>
                        Popover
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
                                    Extended CSS selector for the element it sits next to. See{" "}
                                    <a href={url("concepts/selecting-elements")}>Selecting elements</a>
                                </>
                            ),
                        },
                        {
                            name: "fit",
                            values: FITS.map(([value]) => value),
                            default: "none",
                            description: (
                                <>
                                    How it moves to stay inside the window and the anchor's scroll container, when there
                                    is room; the most specific <k-code>[fit]</k-code> attribute wins
                                </>
                            ),
                        },
                        {
                            name: "fit:x",
                            values: FITS.map(([value]) => value),
                            description: (
                                <>
                                    <k-code>[fit]</k-code> along the x axis
                                </>
                            ),
                        },
                        {
                            name: "fit:y",
                            values: FITS.map(([value]) => value),
                            description: (
                                <>
                                    <k-code>[fit]</k-code> along the y axis
                                </>
                            ),
                        },
                        {
                            name: "fit:window",
                            values: FITS.map(([value]) => value),
                            description: (
                                <>
                                    <k-code>[fit]</k-code> for the window only
                                </>
                            ),
                        },
                        {
                            name: "fit:window:x",
                            values: FITS.map(([value]) => value),
                            description: (
                                <>
                                    <k-code>[fit]</k-code> for the window only, along the x axis
                                </>
                            ),
                        },
                        {
                            name: "fit:window:y",
                            values: FITS.map(([value]) => value),
                            description: (
                                <>
                                    <k-code>[fit]</k-code> for the window only, along the y axis
                                </>
                            ),
                        },
                        {
                            name: "overflow",
                            values: OVERFLOWS.map(([value]) => value),
                            default: "spill",
                            description: (
                                <>
                                    What happens to it when <k-code>[fit]</k-code> couldn't keep it inside the window
                                    and the anchor's scroll container
                                </>
                            ),
                        },
                        {
                            name: "overflow:x",
                            values: OVERFLOWS.map(([value]) => value),
                            description: (
                                <>
                                    <k-code>[overflow]</k-code> along the x axis
                                </>
                            ),
                        },
                        {
                            name: "overflow:y",
                            values: OVERFLOWS.map(([value]) => value),
                            description: (
                                <>
                                    <k-code>[overflow]</k-code> along the y axis
                                </>
                            ),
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

                <UsageSection>
                    <k-section label="Opening and closing" link:path gap="card" flex="column">
                        <p>
                            The popover shows while <k-code>[open]</k-code> is set, and is hidden while its anchor is
                            scrolled out of view.
                        </p>
                        <Demo>{`
                            <k-popover class="fg-primary">
                                <k-button slot="anchor" variant="border" onclick="${TOGGLE_POPOVER}">Toggle</k-button>
                                <k-frame class="fg-primary border radius p-line">
                                    Open
                                </k-frame>
                            </k-popover>
                        `}</Demo>
                    </k-section>
                    <k-section label="Placement and alignment" link:path gap="card" flex="column">
                        <p>
                            Each combination of <k-code>[placement]</k-code> and <k-code>[align]</k-code> puts the
                            popover in a different spot around its anchor.
                        </p>
                        <Demo>{`
                            <k-table variant="grid:borderless" maxwidth="shrink">
                                <k-thead>
                                    <k-tr>
                                        ${renderMatrixCorner("align", "placement", 40)}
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
                                            <k-popover placement="${placement}" align="${align}">
                                                <k-button slot="anchor" variant="border" onclick="${TOGGLE_POPOVER}">Toggle</k-button>
                                                <k-card class="fg-primary">
                                                    Popover
                                                </k-card>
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
                    <k-section label="Fit" link:path gap="card" flex="column">
                        <p>
                            <k-code>[fit]</k-code> sets how the popover rearranges to stay inside the bounds when there
                            is room.
                        </p>
                        <Demo>{`
                            <k-table>
                                <k-thead>
                                    <k-tr>
                                        <k-th>Value</k-th>
                                        <k-th grow>Effect</k-th>
                                        <k-th>Example (wide popover)</k-th>
                                        <k-th>Example (wide anchor)</k-th>
                                    </k-tr>
                                </k-thead>
                                <k-tbody>
                                    ${FITS.map(
                                        ([fit, effect]) => `<k-tr>
                                        <k-td><k-code>${fit}</k-code></k-td>
                                        <k-td>${effect}</k-td>
                                        <k-td class="py-2xl">
                                            <div class="border radius overflow-auto" style="box-sizing: border-box; height: 8rem; width: 9rem; display: flex; align-items: flex-start; justify-content: flex-end; padding-top: 1rem">
                                                <k-popover class="fg-primary" open placement="top" fit="${fit}" overflow="spill">
                                                    <k-button slot="anchor" variant="border">Anchor</k-button>
                                                    <k-frame class="fg-primary border radius px-xl py-line">
                                                        Popover
                                                    </k-frame>
                                                </k-popover>
                                            </div>
                                        </k-td>
                                        <k-td class="py-2xl">
                                            <div class="border radius overflow-auto" style="box-sizing: border-box; height: 8rem; width: 9rem; display: flex; align-items: flex-start; justify-content: flex-end; padding-top: 1rem">
                                                <k-popover class="fg-primary" open placement="top" fit="${fit}" overflow="spill">
                                                    <k-button slot="anchor" variant="border"><p class="px-card">Anchor</p></k-button>
                                                    <k-frame class="fg-primary border radius p-line">
                                                        Popover
                                                    </k-frame>
                                                </k-popover>
                                            </div>
                                        </k-td>
                                    </k-tr>`,
                                    ).join(`\n${" ".repeat(36)}`)}
                                </k-tbody>
                            </k-table>
                        `}</Demo>
                    </k-section>
                    <k-section label="Overflow" link:path gap="card" flex="column">
                        <p>
                            <k-code>[overflow]</k-code> sets what the popover does when <k-code>[fit]</k-code> couldn't
                            keep it inside the bounds.
                        </p>
                        <Demo>{`
                            <k-table>
                                <k-thead>
                                    <k-tr>
                                        <k-th>Value</k-th>
                                        <k-th grow>Effect</k-th>
                                        <k-th>Example</k-th>
                                    </k-tr>
                                </k-thead>
                                <k-tbody>
                                    ${OVERFLOWS.map(
                                        ([overflow, effect]) => `<k-tr>
                                        <k-td><k-code>${overflow}</k-code></k-td>
                                        <k-td>${effect}</k-td>
                                        <k-td class="py-2xl">
                                            <div class="border radius overflow-auto" style="box-sizing: border-box; height: 8rem; padding-top: 1rem; width: 9rem">
                                                <k-popover class="fg-primary" open placement="top" fit="none" overflow="${overflow}">
                                                    <k-button slot="anchor" variant="border">Anchor</k-button>
                                                    <k-frame class="fg-primary border radius px-xl py-line">
                                                        Popover
                                                    </k-frame>
                                                </k-popover>
                                            </div>
                                        </k-td>
                                    </k-tr>`,
                                    ).join(`\n${" ".repeat(36)}`)}
                                </k-tbody>
                            </k-table>
                        `}</Demo>
                    </k-section>
                    <k-section label="Staying on screen" link:path gap="card" flex="column">
                        <p>
                            <k-code>[fit:window]</k-code> applies a fit to window only, so it can cover its scroll
                            container and still stay on screen. Scroll these to the top of the window and watch for the
                            flip.
                        </p>
                        <Demo>{`
                            <k-table variant="table:borderless" maxwidth="shrink">
                                <k-tbody>
                                    ${["fit", "fit:window"]
                                        .map(
                                            (attribute) => `<k-tr>
                                        <k-td><k-code>${attribute}="flip"</k-code></k-td>
                                        <k-td class="py-card">
                                            <div class="border radius overflow-auto" style="box-sizing: border-box; height: 8rem; padding-top: 1rem; width: 9rem">
                                                <k-popover open placement="top" ${attribute}="flip">
                                                    <div class="radius border p-line" slot="anchor" style="height:5rem;width:fit-content;">Anchor</div>
                                                    <k-frame class="fg-primary border radius p-line">
                                                        Popover
                                                    </k-frame>
                                                </k-popover>
                                            </div>
                                        </k-td>
                                    </k-tr>`,
                                        )
                                        .join(`\n${" ".repeat(36)}`)}
                                </k-tbody>
                            </k-table>
                        `}</Demo>
                    </k-section>
                    <k-section label="Anchoring" link:path gap="card" flex="column">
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
                </UsageSection>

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
