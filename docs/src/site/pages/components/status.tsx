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
import { Layout } from "../../layout.tsx";

const COLORS = ["text-strong", "text", "text-weak", "primary", "accent", "danger", "success", "warning", "secret"];
const STATES = ["info", "attention", "important", "success", "warning", "danger", "secret", "loading"] as const;

export default function Status() {
    return (
        <Layout title="k-status" path="/components/status">
            <ComponentTitle component="status">
                <p>A general-purpose status indicator, with optional pop-up message.</p>
            </ComponentTitle>

            <Demo>{`
                <k-status state="warning" message="Some status message"></k-status>
            `}</Demo>

            <ImportSection component="status" />
            <AttributesSection
                attributes={[
                    {
                        name: "state",
                        values: [...STATES],
                        description: "Which symbol to show",
                    },
                    {
                        name: "color",
                        values: COLORS,
                        description: (
                            <>
                                The symbol's color, which will override the default color associated with the given{" "}
                                <k-code>[state]</k-code>
                            </>
                        ),
                    },
                    {
                        name: "message",
                        description: "The tooltip text",
                    },
                    {
                        name: "message:placement",
                        values: ["top", "bottom", "start", "end"],
                        default: "top",
                        description: "Which side of the symbol the tooltip sits on",
                    },
                    {
                        name: "message:align",
                        values: ["start", "center", "end"],
                        default: "center",
                        description: "Which edge of the symbol the tooltip lines up with",
                    },
                ]}
            />

            <SlotsSection
                slots={[
                    {
                        name: "state",
                        description: (
                            <>
                                The symbol, in place of the one <k-code>[state]</k-code> picks
                            </>
                        ),
                    },
                    {
                        name: "message",
                        description: (
                            <>
                                The content of the tooltip, in place of <k-code>[message]</k-code>
                            </>
                        ),
                    },
                ]}
            />

            <PartsSection parts={[]} />

            <UsageSection>
                <k-section label="States" link:path gap="card" flex="column">
                    <p>Each state has its own symbol and color.</p>
                    <Demo>{`
                        <k-table variant="grid:borderless" maxwidth="shrink">
                            <k-thead>
                                <k-tr>
                                    <k-th><k-code>[state]</k-code></k-th>
                                    ${STATES.map((state) => `<k-th><k-code>${state}</k-code></k-th>`).join(`\n${" ".repeat(36)}`)}
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                <k-tr>
                                    <k-td>Example</k-td>
                                    ${STATES.map((state) => `<k-td><k-status state="${state}"></k-status></k-td>`).join(`\n${" ".repeat(36)}`)}
                                </k-tr>
                            </k-tbody>
                        </k-table>
                    `}</Demo>
                </k-section>

                <k-section label="Color and message" link:path gap="card" flex="column">
                    <p>
                        Set <k-code>[color]</k-code> to override the symbol color, and <k-code>[message]</k-code> for
                        the tooltip text.
                    </p>
                    <Demo>{`
                        <k-status state="info" color="primary" message="Drawn in the primary color"></k-status>
                    `}</Demo>
                </k-section>

                <k-section label="Custom symbol and rich message" link:path gap="card" flex="column">
                    <p>They symbol and message can also be provided via slots.</p>
                    <Demo>{`
                        <k-status state="success">
                            <k-icon slot="state" name="sparkle"></k-icon>
                            <span slot="message">A <b class="fg-primary">custom</b> message</span>
                        </k-status>
                    `}</Demo>
                </k-section>

                <k-section label="Changing it with an event" link:path gap="card" flex="column">
                    <p>
                        A <k-code>k:trigger:status</k-code> event sent to the element sets the fields in its{" "}
                        <k-code>detail</k-code>: <k-code>state</k-code>, <k-code>color</k-code> and{" "}
                        <k-code>message</k-code>.
                    </p>
                    <Demo>{`
                        <k-frame flex="column" gap="card">
                            <p>Saving... <k-status id="status-demo-saving" state="loading" message="Saving"></k-status></p>
                            <k-button id="status-demo-finish">Finish</k-button>
                        </k-frame>
                        <script>
                            document.getElementById("status-demo-finish").addEventListener("click", () => {
                                document.getElementById("status-demo-saving").dispatchEvent(
                                    new CustomEvent("k:trigger:status", { detail: { state: "success", message: "Saved" } }),
                                );
                            });
                        </script>
                    `}</Demo>
                </k-section>
            </UsageSection>

            <EventsSection
                events={[
                    {
                        name: "k:trigger:status",
                        detail: [
                            {
                                name: "state",
                                description: (
                                    <>
                                        Equivalent to the <k-code>[state]</k-code> attribute.
                                    </>
                                ),
                            },
                            {
                                name: "color",
                                description: (
                                    <>
                                        Equivalent to the <k-code>[color]</k-code> attribute.
                                    </>
                                ),
                            },
                            {
                                name: "message",
                                description: (
                                    <>
                                        Equivalent to the <k-code>[message]</k-code> attribute.
                                    </>
                                ),
                            },
                        ],
                        cancelEffect: "",
                        description:
                            "Listens for it on the element itself. A field that is omitted or null is a no-op, and an empty string is a clear.",
                    },
                    {
                        name: "k:before:status",
                        detail: [
                            { name: "state", description: "The requested state" },
                            { name: "color", description: "The requested color" },
                            { name: "message", description: "The requested message" },
                        ],
                        cancelEffect: "Keeps the status as it is.",
                        description: (
                            <>
                                Fires when a <k-code>k:trigger:status</k-code> event reaches the element, before the
                                status changes.
                            </>
                        ),
                    },
                    {
                        name: "k:after:status",
                        detail: [
                            { name: "state", description: "The state it now shows" },
                            { name: "color", description: "The color it now shows, null for the state's own" },
                            { name: "message", description: "The message it now shows" },
                        ],
                        description: "Fires after the element has changed what it shows.",
                    },
                ]}
            />

            <PassiveSection
                behaviors={[
                    {
                        active: (
                            <>
                                A <k-code>k:trigger:status</k-code> event sent to the element fires{" "}
                                <k-code>k:before:status</k-code>, sets its state, color and message and fires{" "}
                                <k-code>k:after:status</k-code>
                            </>
                        ),
                        passive: (
                            <>
                                Fires <k-code>k:before:status</k-code> only
                            </>
                        ),
                    },
                ]}
            />

            <VariablesSection component="status" />
        </Layout>
    );
}
