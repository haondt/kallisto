import {
    ANY_VALUE,
    AttributesSection,
    ELEMENT_ID,
    EVENT_NAMES,
    EXTENDED_SELECTOR,
    TIMESPAN,
    VARIANT_DESCRIPTION,
} from "../../components/attributes-section.tsx";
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
import { Layout } from "../../layout.tsx";

export default function Button() {
    return (
        <Layout title="k-button" path="/components/button">
            <ComponentTitle component="button" />

            <Demo>
                <k-button color="primary">Save</k-button>
                <k-button variant="border">Cancel</k-button>
            </Demo>

            <ImportSection component="button" />
            <AttributesSection
                attributes={[
                    {
                        name: "variant",
                        values: ["fill", "ghost", "plain", "outline", "border", "borderless"],
                        default: "fill",
                        description: VARIANT_DESCRIPTION,
                    },
                    {
                        name: "color",
                        values: [
                            "text-strong",
                            "text",
                            "text-weak",
                            "primary",
                            "accent",
                            "danger",
                            "success",
                            "secret",
                        ],
                        default: "text",
                        description: "The color the look is drawn in",
                    },
                    {
                        name: "type",
                        values: ["button", "submit", "reset"],
                        default: "button",
                        description: "What a click does to the form",
                    },
                    {
                        name: "form",
                        values: [ELEMENT_ID],
                        defaultText: "enclosing form",
                        description: "The form to submit or reset",
                    },
                    {
                        name: "name",
                        values: [ANY_VALUE],
                        description: (
                            <>
                                The name the button submits its <k-code>[value]</k-code> under when it submits the form
                            </>
                        ),
                    },
                    {
                        name: "value",
                        values: [ANY_VALUE],
                        description: (
                            <>
                                What the button submits under its <k-code>[name]</k-code>
                            </>
                        ),
                    },
                    {
                        name: "formnovalidate",
                        description: "Submits without validating the form",
                    },
                    {
                        name: "disabled",
                        description: "Faded and not clickable",
                    },
                    {
                        name: "toggleable",
                        description: (
                            <>
                                Makes the button a switch that toggles <k-code>[toggled]</k-code> on click
                            </>
                        ),
                    },
                    {
                        name: "toggled",
                        description: (
                            <>
                                Whether a <k-code>[toggleable]</k-code> button is on
                            </>
                        ),
                    },
                    {
                        name: "loading",
                        description: "Shows a spinner in place of the label and blocks clicks",
                    },
                    {
                        name: "showloading",
                        values: [EVENT_NAMES],
                        description: (
                            <>
                                Events that turn <k-code>[loading]</k-code> on
                            </>
                        ),
                    },
                    {
                        name: "hideloading",
                        values: [EVENT_NAMES],
                        description: (
                            <>
                                Events that turn <k-code>[loading]</k-code> off
                            </>
                        ),
                    },
                    {
                        name: "loadingsource",
                        values: [EXTENDED_SELECTOR],

                        defaultText: "this button",
                        description: (
                            <>
                                Elements that dispatch the <k-code>[*loading]</k-code> events
                            </>
                        ),
                    },
                    {
                        name: "loadingdelay",
                        values: [TIMESPAN],

                        default: "--k-loading-delay",
                        description: (
                            <>
                                How long a <k-code>show</k-code> event waits before the spinner appears
                            </>
                        ),
                    },
                ]}
            />

            <SlotsSection slots={[{ description: "The label" }]} />

            <PartsSection parts={[{ name: "button", description: "The inner button" }]} />

            <UsageSection>
                <k-section label="Variants and colors" link:path gap="card" flex="column">
                    <p>
                        The <k-code>[variant]</k-code> and <k-code>[color]</k-code> attributes can be combined to
                        produce a number of different styles. <k-code>plain</k-code> provides no styling beyond color,
                        so the button may be styled by its container.
                    </p>
                    <Demo>
                        <k-table variant="grid:borderless" maxwidth="shrink">
                            <k-thead>
                                <k-tr>
                                    <MatrixCorner across="color" down="variant" />
                                    <k-th>
                                        <k-code>text-strong</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>text</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>text-weak</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>primary</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>accent</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>danger</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>success</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>secret</k-code>
                                    </k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                <k-tr>
                                    <k-td>
                                        <k-code>fill</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="fill" color="text-strong">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="fill" color="text">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="fill" color="text-weak">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="fill" color="primary">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="fill" color="accent">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="fill" color="danger">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="fill" color="success">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="fill" color="secret">
                                            Button
                                        </k-button>
                                    </k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>ghost</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="ghost" color="text-strong">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="ghost" color="text">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="ghost" color="text-weak">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="ghost" color="primary">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="ghost" color="accent">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="ghost" color="danger">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="ghost" color="success">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="ghost" color="secret">
                                            Button
                                        </k-button>
                                    </k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>plain</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="plain" color="text-strong">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="plain" color="text">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="plain" color="text-weak">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="plain" color="primary">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="plain" color="accent">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="plain" color="danger">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="plain" color="success">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="plain" color="secret">
                                            Button
                                        </k-button>
                                    </k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>outline</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="outline" color="text-strong">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="outline" color="text">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="outline" color="text-weak">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="outline" color="primary">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="outline" color="accent">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="outline" color="danger">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="outline" color="success">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="outline" color="secret">
                                            Button
                                        </k-button>
                                    </k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>border</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="border" color="text-strong">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="border" color="text">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="border" color="text-weak">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="border" color="primary">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="border" color="accent">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="border" color="danger">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="border" color="success">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="border" color="secret">
                                            Button
                                        </k-button>
                                    </k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>borderless</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="borderless" color="text-strong">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="borderless" color="text">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="borderless" color="text-weak">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="borderless" color="primary">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="borderless" color="accent">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="borderless" color="danger">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="borderless" color="success">
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button variant="borderless" color="secret">
                                            Button
                                        </k-button>
                                    </k-td>
                                </k-tr>
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>
                <k-section label="Type and form" link:path gap="card" flex="column">
                    <p>
                        <k-code>submit</k-code> and <k-code>reset</k-code> act on the enclosing form, or on the form
                        named by <k-code>[form]</k-code>.
                    </p>
                    <Demo>
                        <k-frame gap="card" flex="column">
                            <form
                                id="button-demo-form"
                                class="border border-radius p-card flex flex-col align-items-center gap-line"
                                onsubmit="event.preventDefault(); this.querySelector('output').value = 'submitted'"
                                onreset="this.querySelector('output').value = 'reset'"
                            >
                                <k-buttons>
                                    <k-button type="submit" color="primary">
                                        Submit
                                    </k-button>
                                    <k-button type="reset" variant="border">
                                        Reset
                                    </k-button>
                                </k-buttons>
                                <output></output>
                            </form>
                            <k-button type="submit" form="button-demo-form" variant="outline">
                                Submit from outside
                            </k-button>
                        </k-frame>
                    </Demo>
                </k-section>
                <k-section label="Disabled state" link:path gap="card" flex="column">
                    <p>A disabled button is faded and can't be clicked, in each variant.</p>
                    <Demo>
                        <k-table variant="grid:borderless" maxwidth="shrink">
                            <k-thead>
                                <k-tr>
                                    <k-th>
                                        <k-code>fill</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>ghost</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>plain</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>outline</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>border</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>borderless</k-code>
                                    </k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                <k-tr>
                                    <k-td>
                                        <k-button color="primary" variant="fill" disabled>
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button color="primary" variant="ghost" disabled>
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button color="primary" variant="plain" disabled>
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button color="primary" variant="outline" disabled>
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button color="primary" variant="border" disabled>
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button color="primary" variant="borderless" disabled>
                                            Button
                                        </k-button>
                                    </k-td>
                                </k-tr>
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>
                <k-section label="Toggleable state" link:path gap="card" flex="column">
                    <p>
                        Allows the button to act as a clickable toggle, which is reflected in its{" "}
                        <k-code>[toggled]</k-code> attribute.
                    </p>
                    <Demo>
                        <k-table variant="grid:borderless" maxwidth="shrink">
                            <k-thead>
                                <k-tr>
                                    <k-th>
                                        <k-code>fill</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>ghost</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>plain</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>outline</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>border</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>borderless</k-code>
                                    </k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                <k-tr>
                                    <k-td>
                                        <k-button color="primary" variant="fill" toggleable>
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button color="primary" variant="ghost" toggleable>
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button color="primary" variant="plain" toggleable>
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button color="primary" variant="outline" toggleable>
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button color="primary" variant="border" toggleable>
                                            Button
                                        </k-button>
                                    </k-td>
                                    <k-td>
                                        <k-button color="primary" variant="borderless" toggleable>
                                            Button
                                        </k-button>
                                    </k-td>
                                </k-tr>
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>
                <k-section label="Loading states" link:path gap="card" flex="column">
                    <p>
                        The <k-code>[loading]</k-code> attribute shows a spinner and prevents the button from being
                        interacted with.
                    </p>
                    <Demo>
                        <k-button loading>Button</k-button>
                    </Demo>

                    <p>
                        The <k-code>[showloading]</k-code> and <k-code>[hideloading]</k-code> attributes wire up event
                        listeners to set or unset the <k-code>[loading]</k-code> attribute (space-separated event
                        names). <k-code>[loadingdelay]</k-code>
                        can be used to stop <k-code>[showloading]</k-code> events from changing the button state until
                        the delay has passed without receiving a <k-code>[hideloading]</k-code> event. This can help
                        prevent flickering buttons.
                    </p>
                    <Demo>
                        <k-button
                            showloading="click"
                            hideloading="work:done"
                            loadingdelay="500"
                            onclick="setTimeout(() => this.dispatchEvent(new Event('work:done')), 300)"
                        >
                            Do short work
                        </k-button>
                        <k-button
                            showloading="click"
                            hideloading="work:done"
                            loadingdelay="500"
                            onclick="setTimeout(() => this.dispatchEvent(new Event('work:done')), 1500)"
                        >
                            Do long work
                        </k-button>
                    </Demo>
                    <p>
                        <k-code>[loadingsource]</k-code> allows the events to come from another source. It's given as a
                        css selector, and may match multiple elements.
                    </p>
                    <Demo>
                        <k-button id="button-demo-source">Start work</k-button>
                        <k-button
                            variant="outline"
                            color="primary"
                            loadingsource="#button-demo-source"
                            showloading="work:started"
                            hideloading="work:done"
                        >
                            Watching
                        </k-button>
                        <script>{`
                                document.getElementById("button-demo-source").addEventListener("click", (event) => {
                                    const source = event.currentTarget;
                                    source.dispatchEvent(new Event("work:started"));
                                    setTimeout(() => source.dispatchEvent(new Event("work:done")), 1500);
                                });
                            `}</script>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection
                events={[
                    {
                        name: "k:before:toggle",
                        detail: [
                            {
                                name: "state",
                                description: (
                                    <>
                                        <k-code>"on"</k-code> or <k-code>"off"</k-code>, the state the button is about
                                        to have
                                    </>
                                ),
                            },
                        ],
                        cancelEffect: "Keeps the button in its current state.",
                        description: (
                            <>
                                Fires when a <k-code>[toggleable]</k-code> button is clicked, before{" "}
                                <k-code>[toggled]</k-code> changes.
                            </>
                        ),
                    },
                    {
                        name: "k:after:toggle",
                        detail: [
                            {
                                name: "state",
                                description: (
                                    <>
                                        <k-code>"on"</k-code> or <k-code>"off"</k-code>, the state the button now has
                                    </>
                                ),
                            },
                        ],
                        description: (
                            <>
                                Fires after a click has changed <k-code>[toggled]</k-code>.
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
                                Clicking a <k-code>[toggleable]</k-code> button fires <k-code>k:before:toggle</k-code>,
                                flips <k-code>[toggled]</k-code> and fires <k-code>k:after:toggle</k-code>
                            </>
                        ),
                        passive: (
                            <>
                                Fires <k-code>k:before:toggle</k-code> only
                            </>
                        ),
                    },
                    {
                        active: (
                            <>
                                The <k-code>[showloading]</k-code> and <k-code>[hideloading]</k-code> events set and
                                remove <k-code>[loading]</k-code>
                            </>
                        ),
                        passive: (
                            <>
                                <k-code>[loading]</k-code> stays as it is
                            </>
                        ),
                    },
                ]}
            />

            <VariablesSection component="button" />
        </Layout>
    );
}
