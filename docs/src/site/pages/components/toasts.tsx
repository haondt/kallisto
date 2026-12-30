import { KAfterStatusEvent, KBeforeStatusEvent, KTriggerStatusEvent } from "../../../../../src/core/events/common.ts";
import { AttributesSection } from "../../components/attributes-section.tsx";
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
import { Layout } from "../../layout.tsx";

export default function Toasts() {
    return (
        <Layout title="k-toasts" path="/components/toasts">
            <ComponentTitle component="toasts" />

            <Demo>
                <k-toasts id="demo-toasts"></k-toasts>
                <k-button
                    variant="border"
                    onclick="
    document.getElementById('demo-toasts').dispatchEvent(
        new CustomEvent('k:trigger:status', { detail: { state: 'success', message: 'Saved' } }),
    );
"
                >
                    Show a toast
                </k-button>
            </Demo>

            <ImportSection component="toasts" />
            <AttributesSection component="toasts" />

            <SlotsSection
                slots={[
                    {
                        description: (
                            <>
                                The <ComponentTag component="toast" /> elements in the stack
                            </>
                        ),
                    },
                ]}
            />

            <PartsSection parts={[{ name: "stack", description: "The fixed box that holds the toasts" }]} />

            <UsageSection>
                <k-section label="Creating toasts from status events" link:path gap="card" flex="column">
                    <p>
                        Send <k-code>k:trigger:status</k-code> to create a toast.
                    </p>
                    <Demo>
                        <k-button
                            variant="border"
                            onclick="
    document.getElementById('demo-toasts').dispatchEvent(
        new CustomEvent('k:trigger:status', { detail: { state: 'danger', message: 'Upload failed' } }),
    );
"
                        >
                            Send an event
                        </k-button>
                    </Demo>
                </k-section>
                <k-section label="Adding toasts in markup" link:path gap="card" flex="column">
                    <p>
                        Place <ComponentTag component="toast" /> components in the default slot. New toasts should
                        always be added{" "}
                        <a href="https://developer.mozilla.org/en-US/docs/Web/API/Element/insertAdjacentHTML#beforeend">
                            <k-code>beforeend</k-code>
                        </a>
                        , as <k-code>[placement]</k-code> will handle the display order internally.
                    </p>
                    <Demo>
                        <k-button
                            variant="border"
                            onclick="
    document.getElementById('demo-toasts').insertAdjacentHTML(
        'beforeend',
        `<k-toast label='Backups'>The last backup <strong>finished</strong> an hour ago.</k-toast>`,
    );
"
                        >
                            Append a toast
                        </k-button>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection
                events={[
                    {
                        event: KBeforeStatusEvent,
                        cancelEffect: "No toast is added.",
                        description: "Fires before a toast is added.",
                    },
                    { event: KAfterStatusEvent, description: "Fires after a toast is added." },
                    {
                        event: KTriggerStatusEvent,
                        description: "Adds a toast.",
                        detail: [
                            { name: "state", description: "The toast's template" },
                            { name: "color", description: "The toast's color, overriding the template's" },
                            { name: "message", description: "The toast's body" },
                        ],
                    },
                ]}
            />

            <PassiveSection
                behaviors={[
                    {
                        active: (
                            <>
                                A <k-code>k:trigger:status</k-code> event fires <k-code>k:before:status</k-code>, adds a
                                toast and fires <k-code>k:after:status</k-code>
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

            <VariablesSection component="toasts" />
        </Layout>
    );
}
