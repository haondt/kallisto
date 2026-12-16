import { KTriggerStatusEvent } from "../../../../../src/core/events/common.ts";
import { ANY_VALUE, AttributesSection, NUMBER, REGEX } from "../../components/attributes-section.tsx";
import { ComponentTag } from "../../components/component-tag.tsx";
import { ComponentTitle } from "../../components/component-title.tsx";
import { Demo } from "../../components/demo.tsx";
import { EventsSection } from "../../components/events-section/events-section.tsx";
import { ImportSection } from "../../components/import-section.tsx";
import { PartsSection } from "../../components/parts-section.tsx";
import { PassiveSection } from "../../components/passive-section.tsx";
import { SlotsSection } from "../../components/slots-section.tsx";
import { UsageSection } from "../../components/usage-section.tsx";
import { VariablesSection } from "../../components/variables-section.tsx";
import { INPUT_MODES } from "../../domain/control.ts";
import { STATUS_COLOR_NAMES, STATUS_STATE_NAMES } from "../../domain/status.ts";
import { Layout } from "../../layout.tsx";

const SET_STATUS_ONCLICK = `this.previousElementSibling.dispatchEvent(new CustomEvent('${KTriggerStatusEvent.type}', { detail: { state: 'danger', message: 'Already taken' } }))`;

export default function TextControl() {
    return (
        <Layout title="k-text-control" path="/components/text-control">
            <ComponentTitle component="text-control" />

            <Demo>
                <k-field>
                    <k-text-control name="name" placeholder="Your name"></k-text-control>
                </k-field>
            </Demo>

            <ImportSection component="text-control" />
            <AttributesSection
                attributes={[
                    { name: "name", values: [ANY_VALUE], description: "The name the value is submitted under" },
                    { name: "value", values: [ANY_VALUE], description: "The text" },
                    { name: "placeholder", values: [ANY_VALUE], description: "Text shown while the control is empty" },
                    {
                        name: "type",
                        values: ["text", "email", "url", "tel", "password", "search"],
                        default: "text",
                        description: "What kind of text it holds, which sets its keyboard and its validation",
                    },
                    { name: "required", description: "Whether the control must have a value" },
                    { name: "disabled", description: "Stops the control taking input and being submitted" },
                    {
                        name: "autocomplete",
                        values: ["off", "on", ANY_VALUE],
                        default: "off",
                        description: "Hints what the browser may fill in",
                    },
                    { name: "inputmode", values: INPUT_MODES, description: "Hints which keyboard to show" },
                    { name: "pattern", values: [REGEX], description: "A regular expression the value must match" },
                    { name: "minlength", values: [NUMBER], description: "The fewest characters the value may have" },
                    { name: "maxlength", values: [NUMBER], description: "The most characters the value may have" },
                    { name: "autoselect", description: "Selects the text when the control first shows" },
                    {
                        name: "error",
                        values: [ANY_VALUE],
                        description: "An error message, which manually invalidates the field",
                    },
                    {
                        name: "status",
                        values: [...STATUS_STATE_NAMES],
                        description: (
                            <>
                                Shows a <ComponentTag component="status" /> symbol at the end of the control
                            </>
                        ),
                    },
                    {
                        name: "status:color",
                        values: STATUS_COLOR_NAMES,
                        description: (
                            <>
                                Overrides the <k-code>[status]</k-code> color
                            </>
                        ),
                    },
                    {
                        name: "status:message",
                        values: [ANY_VALUE],
                        description: (
                            <>
                                Overrides the <k-code>[status]</k-code> message
                            </>
                        ),
                    },
                ]}
            />

            <SlotsSection
                slots={[
                    {
                        name: "status",
                        description: "Replaces the status symbol entirely",
                    },
                    {
                        name: "status:message",
                        description: "Replaces the status tooltip content entirely",
                    },
                ]}
            />

            <PartsSection
                parts={[
                    { name: "input", description: "The input" },
                    { name: "status", description: "The status symbol" },
                ]}
            />

            <UsageSection>
                <k-section label="Status" link:path gap="card" flex="column">
                    <p>
                        The <k-code>[status]</k-code> is reflected with a <ComponentTag component="status" /> at the end
                        of the control.
                    </p>
                    <Demo>
                        <k-table variant="grid:borderless" maxwidth="shrink">
                            <k-thead>
                                <k-tr>
                                    <k-th>
                                        <k-code>[status]</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code safe>{"<k-text-control>"}</k-code>
                                    </k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                {STATUS_STATE_NAMES.map((status) => (
                                    <k-tr>
                                        <k-td>
                                            <k-code>{status}</k-code>
                                        </k-td>
                                        <k-td>
                                            <k-field>
                                                <k-text-control status={status} value="Some text"></k-text-control>
                                            </k-field>
                                        </k-td>
                                    </k-tr>
                                ))}
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>

                <k-section label="Status style overrides" link:path gap="card" flex="column">
                    <p>
                        Use <k-code>[status:color]</k-code> and <k-code>[status:message]</k-code> to override the status
                        properties, or the equivalent slots to replace the content entirely.
                    </p>
                    <Demo>
                        <k-frame flex="column" gap="line">
                            <k-field>
                                <k-text-control
                                    status="info"
                                    status:color="primary"
                                    status:message="Drawn in the primary color"
                                    value="Attribute overrides"
                                ></k-text-control>
                            </k-field>
                            <k-field>
                                <k-text-control value="Slot overrides">
                                    <k-icon slot="status" name="sparkle" class="fg-secret"></k-icon>
                                    <p slot="status:message">
                                        A <b class="fg-primary">custom</b> message
                                    </p>
                                </k-text-control>
                            </k-field>
                        </k-frame>
                    </Demo>
                </k-section>

                <k-section label="Changing the status with an event" link:path gap="card" flex="column">
                    <p>
                        A <k-code>k:trigger:status</k-code> event sent to the control sets the status from its{" "}
                        <k-code>detail</k-code>: <k-code>state</k-code>, <k-code>color</k-code> and{" "}
                        <k-code>message</k-code>.
                    </p>
                    <Demo>
                        <k-field label="Name">
                            <k-frame flex="row" gap="line">
                                <k-text-control value="taken-name"></k-text-control>
                                <k-button onclick={SET_STATUS_ONCLICK}>Check</k-button>
                            </k-frame>
                        </k-field>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection events={[{ family: "control" }]} />

            <PassiveSection
                behaviors={[
                    {
                        active: (
                            <>
                                A <k-code>k:trigger:status</k-code> event sent to the control fires{" "}
                                <k-code>k:before:status</k-code>, is passed on to its status and fires{" "}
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

            <VariablesSection component="text-control" />
        </Layout>
    );
}
