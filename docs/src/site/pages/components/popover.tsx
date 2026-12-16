import { url } from "../../../config.ts";
import { ApiSection } from "../../components/api-section.tsx";
import { AttributesSection, EXTENDED_SELECTOR } from "../../components/attributes-section.tsx";
import { ComponentTitle } from "../../components/component-title.tsx";
import { Demo } from "../../components/demo.tsx";
import { EventsSection } from "../../components/events-section/events-section.tsx";
import { ImportSection } from "../../components/import-section.tsx";
import { MatrixCorner } from "../../components/matrix-corner.tsx";
import { PartsSection } from "../../components/parts-section.tsx";
import { PassiveSection } from "../../components/passive-section.tsx";
import { SlotsSection } from "../../components/slots-section.tsx";
import { UsageSection } from "../../components/usage-section.tsx";
import { VariablesSection } from "../../components/variables-section.tsx";
import { SHOW_HIDE } from "../../domain/popover.ts";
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
        <Layout title="k-popover" path="/components/popover">
            <ComponentTitle component="popover" />

            <Demo>
                <k-popover placement="top">
                    <span
                        slot="anchor"
                        onpointerenter="this.parentElement.open = true"
                        onpointerleave="this.parentElement.open = false"
                        style="cursor: pointer;"
                    >
                        Hover me!
                    </span>
                    Popover
                </k-popover>
            </Demo>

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
                        values: [EXTENDED_SELECTOR],
                        description: "The element it opens beside",
                    },
                    {
                        name: "fit",
                        values: FITS.map(([value]) => value),
                        default: "none",
                        description: (
                            <>
                                How it moves to stay inside the window and the anchor's scroll container, when there is
                                room; the most specific <k-code>[fit]</k-code> attribute wins
                            </>
                        ),
                    },
                    {
                        name: "fit:x",
                        values: FITS.map(([value]) => value),
                        default: "[fit]",
                        description: (
                            <>
                                <k-code>[fit]</k-code> along the x axis
                            </>
                        ),
                    },
                    {
                        name: "fit:y",
                        values: FITS.map(([value]) => value),
                        default: "[fit]",
                        description: (
                            <>
                                <k-code>[fit]</k-code> along the y axis
                            </>
                        ),
                    },
                    {
                        name: "fit:window",
                        values: FITS.map(([value]) => value),
                        default: "[fit]",
                        description: (
                            <>
                                <k-code>[fit]</k-code> for the window only
                            </>
                        ),
                    },
                    {
                        name: "fit:window:x",
                        values: FITS.map(([value]) => value),
                        defaultText: (
                            <>
                                <k-code>[fit:x]</k-code>, then <k-code>[fit:window]</k-code>, then{" "}
                                <k-code>[fit]</k-code>
                            </>
                        ),
                        description: (
                            <>
                                <k-code>[fit]</k-code> for the window only, along the x axis
                            </>
                        ),
                    },
                    {
                        name: "fit:window:y",
                        values: FITS.map(([value]) => value),
                        defaultText: (
                            <>
                                <k-code>[fit:y]</k-code>, then <k-code>[fit:window]</k-code>, then{" "}
                                <k-code>[fit]</k-code>
                            </>
                        ),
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
                                What happens to it when <k-code>[fit]</k-code> couldn't keep it inside the window and
                                the anchor's scroll container
                            </>
                        ),
                    },
                    {
                        name: "overflow:x",
                        values: OVERFLOWS.map(([value]) => value),
                        default: "[overflow]",
                        description: (
                            <>
                                <k-code>[overflow]</k-code> along the x axis
                            </>
                        ),
                    },
                    {
                        name: "overflow:y",
                        values: OVERFLOWS.map(([value]) => value),
                        default: "[overflow]",
                        description: (
                            <>
                                <k-code>[overflow]</k-code> along the y axis
                            </>
                        ),
                    },
                    {
                        name: "closeonscroll",
                        description: "Closes the popover when the window or a scroll container of the anchor scrolls",
                    },
                    {
                        name: "nofade",
                        description: "Turns off the soft fade around the surface",
                    },
                ]}
            />

            <SlotsSection
                slots={[
                    {
                        name: "anchor",
                        description: (
                            <>
                                The element it sits next to, in place of the <k-code>anchor</k-code> attribute
                            </>
                        ),
                    },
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
                    <Demo>
                        <k-popover class="fg-primary">
                            <k-button slot="anchor" variant="border" onclick={TOGGLE_POPOVER}>
                                Toggle
                            </k-button>
                            <k-frame class="fg-primary border border-radius p-line">Open</k-frame>
                        </k-popover>
                    </Demo>
                </k-section>
                <k-section label="Placement and alignment" link:path gap="card" flex="column">
                    <p>
                        Each combination of <k-code>[placement]</k-code> and <k-code>[align]</k-code> puts the popover
                        in a different spot around its anchor.
                    </p>
                    <Demo>
                        <k-table variant="grid:borderless" maxwidth="shrink">
                            <k-thead>
                                <k-tr>
                                    <MatrixCorner across="align" down="placement" />
                                    <k-th>
                                        <k-code>start</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>center</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>end</k-code>
                                    </k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                {["top", "bottom", "start", "end"].map((placement) => (
                                    <k-tr>
                                        <k-td>
                                            <k-code>{placement}</k-code>
                                        </k-td>
                                        {["start", "center", "end"].map((align) => (
                                            <k-td>
                                                <k-popover placement={placement} align={align}>
                                                    <k-button slot="anchor" variant="border" onclick={TOGGLE_POPOVER}>
                                                        Toggle
                                                    </k-button>
                                                    <k-card class="fg-primary">Popover</k-card>
                                                </k-popover>
                                            </k-td>
                                        ))}
                                    </k-tr>
                                ))}
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>
                <k-section label="Fit" link:path gap="card" flex="column">
                    <p>
                        <k-code>[fit]</k-code> sets how the popover rearranges to stay inside the bounds when there is
                        room.
                    </p>
                    <Demo>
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
                                {FITS.map(([fit, effect]) => (
                                    <k-tr>
                                        <k-td>
                                            <k-code>{fit}</k-code>
                                        </k-td>
                                        <k-td>{effect}</k-td>
                                        <k-td class="py-2xl">
                                            <div
                                                class="border border-radius overflow-auto"
                                                style="box-sizing: border-box; height: 8rem; width: 9rem; display: flex; align-items: flex-start; justify-content: flex-end; padding-top: 1rem"
                                            >
                                                <k-popover
                                                    class="fg-primary"
                                                    open
                                                    placement="top"
                                                    fit={fit}
                                                    overflow="spill"
                                                >
                                                    <k-button slot="anchor" variant="border">
                                                        Anchor
                                                    </k-button>
                                                    <k-frame class="fg-primary border border-radius px-xl py-line">
                                                        Popover
                                                    </k-frame>
                                                </k-popover>
                                            </div>
                                        </k-td>
                                        <k-td class="py-2xl">
                                            <div
                                                class="border border-radius overflow-auto"
                                                style="box-sizing: border-box; height: 8rem; width: 9rem; display: flex; align-items: flex-start; justify-content: flex-end; padding-top: 1rem"
                                            >
                                                <k-popover
                                                    class="fg-primary"
                                                    open
                                                    placement="top"
                                                    fit={fit}
                                                    overflow="spill"
                                                >
                                                    <k-button slot="anchor" variant="border">
                                                        <p class="px-card">Anchor</p>
                                                    </k-button>
                                                    <k-frame class="fg-primary border border-radius p-line">
                                                        Popover
                                                    </k-frame>
                                                </k-popover>
                                            </div>
                                        </k-td>
                                    </k-tr>
                                ))}
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>
                <k-section label="Overflow" link:path gap="card" flex="column">
                    <p>
                        <k-code>[overflow]</k-code> sets what the popover does when <k-code>[fit]</k-code> couldn't keep
                        it inside the bounds.
                    </p>
                    <Demo>
                        <k-table>
                            <k-thead>
                                <k-tr>
                                    <k-th>Value</k-th>
                                    <k-th grow>Effect</k-th>
                                    <k-th>Example</k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                {OVERFLOWS.map(([overflow, effect]) => (
                                    <k-tr>
                                        <k-td>
                                            <k-code>{overflow}</k-code>
                                        </k-td>
                                        <k-td>{effect}</k-td>
                                        <k-td class="py-2xl">
                                            <div
                                                class="border border-radius overflow-auto"
                                                style="box-sizing: border-box; height: 8rem; padding-top: 1rem; width: 9rem"
                                            >
                                                <k-popover
                                                    class="fg-primary"
                                                    open
                                                    placement="top"
                                                    fit="none"
                                                    overflow={overflow}
                                                >
                                                    <k-button slot="anchor" variant="border">
                                                        Anchor
                                                    </k-button>
                                                    <k-frame class="fg-primary border border-radius px-xl py-line">
                                                        Popover
                                                    </k-frame>
                                                </k-popover>
                                            </div>
                                        </k-td>
                                    </k-tr>
                                ))}
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>
                <k-section label="Staying on screen" link:path gap="card" flex="column">
                    <p>
                        <k-code>[fit:window]</k-code> applies a fit to window only, so it can cover its scroll container
                        and still stay on screen. Scroll these to the top of the window and watch for the flip.
                    </p>
                    <Demo>
                        <k-table variant="table:borderless" maxwidth="shrink">
                            <k-tbody>
                                {["fit", "fit:window"].map((attribute) => (
                                    <k-tr>
                                        <k-td>
                                            <k-code>{attribute}="flip"</k-code>
                                        </k-td>
                                        <k-td class="py-card">
                                            <div
                                                class="border border-radius overflow-auto"
                                                style="box-sizing: border-box; height: 8rem; padding-top: 1rem; width: 9rem"
                                            >
                                                <k-popover open placement="top" {...{ [attribute]: "flip" }}>
                                                    <div
                                                        class="border-radius border p-line"
                                                        slot="anchor"
                                                        style="height:5rem;width:fit-content;"
                                                    >
                                                        Anchor
                                                    </div>
                                                    <k-frame class="fg-primary border border-radius p-line">
                                                        Popover
                                                    </k-frame>
                                                </k-popover>
                                            </div>
                                        </k-td>
                                    </k-tr>
                                ))}
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>
                <k-section label="Anchoring" link:path gap="card" flex="column">
                    <p>
                        A popover sits next to the element in its <k-code>anchor</k-code> slot, as in the demos above.
                        Set <k-code>[anchor]</k-code> to an{" "}
                        <a hx-boost="true" href={url("concepts/selecting-elements#extended-selectors")}>
                            extended selector
                        </a>
                        , or the <k-code>anchor</k-code> property to an element, to target an element from elsewhere.
                    </p>
                    <Demo>
                        <k-button
                            variant="ghost"
                            onpointerenter="document.getElementById('popover-demo-selected').open = true"
                            onpointerleave="document.getElementById('popover-demo-selected').open = false"
                        >
                            Anchored by selector
                        </k-button>
                        <k-popover class="fg-primary" id="popover-demo-selected" anchor="previous k-button">
                            <k-frame template="card">Popover</k-frame>
                        </k-popover>
                    </Demo>
                    <Demo>
                        <k-button
                            variant="ghost"
                            id="popover-demo-script"
                            onpointerenter="document.getElementById('popover-demo-scripted').open = true"
                            onpointerleave="document.getElementById('popover-demo-scripted').open = false"
                        >
                            Anchored by script
                        </k-button>
                        <k-popover class="fg-primary" id="popover-demo-scripted">
                            <k-frame template="card">Popover</k-frame>
                        </k-popover>
                        <script>{`
                            document.getElementById("popover-demo-scripted").anchor = document.getElementById("popover-demo-script");
                        `}</script>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection events={[{ family: "on-off", subject: "popover", wording: SHOW_HIDE }]} />

            <PassiveSection
                behaviors={[
                    {
                        active: (
                            <>
                                A <k-code>k:trigger:on</k-code>, <k-code>k:trigger:off</k-code> or{" "}
                                <k-code>k:trigger:toggle</k-code> event sent to the popover shows or hides it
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

            <ApiSection>
                <k-table>
                    <k-thead>
                        <k-tr>
                            <k-th>Properties</k-th>
                            <k-th></k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td>
                                <k-code>anchorpoint</k-code>
                            </k-td>
                            <k-td>
                                A point <k-code>{"{ x, y }"}</k-code> in viewport coordinates for the popover to sit
                                next to in place of its anchor. Set it as a property; <k-code>null</k-code> returns the
                                popover to its anchor.
                            </k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
            </ApiSection>

            <VariablesSection component="popover" />
        </Layout>
    );
}
