import { AttributesSection } from "../../components/attributes-section.tsx";
import { ComponentTitle } from "../../components/component-title.tsx";
import { Demo } from "../../components/demo.tsx";
import { EventsSection } from "../../components/events-section/events-section.tsx";
import { ImportSection } from "../../components/import-section.tsx";
import { PartsSection } from "../../components/parts-section.tsx";
import { PassiveSection } from "../../components/passive-section.tsx";
import { SlotsSection } from "../../components/slots-section.tsx";
import { UsageSection } from "../../components/usage-section.tsx";
import { VariablesSection } from "../../components/variables-section.tsx";
import { OPEN_CLOSE } from "../../domain/dialog.ts";
import { Layout } from "../../layout.tsx";

const TEMPLATES = ["info", "attention", "important", "success", "warning", "danger", "secret"];

export default function Toast() {
    return (
        <Layout title="k-toast" path="/components/toast">
            <ComponentTitle component="toast" />

            <Demo block>
                <k-toast template="success" body="Your changes were saved." duration="0"></k-toast>
            </Demo>

            <ImportSection component="toast" />
            <AttributesSection component="toast" />

            <SlotsSection
                slots={[
                    {
                        description: (
                            <>
                                The toast body, in place of <k-code>[body]</k-code>
                            </>
                        ),
                    },
                ]}
            />

            <PartsSection
                parts={[
                    { name: "frame", description: "The toast's frame" },
                    { name: "close", description: "The close button" },
                ]}
            />

            <UsageSection>
                <k-section label="Templates" link:path gap="card" flex="column">
                    <p>A template gives the toast a color, an icon and a title.</p>
                    <Demo block>
                        <k-lite-frame gap="line" grid="fill-3-collapsible">
                            {TEMPLATES.map((template) => (
                                <k-toast template={template} body="Something happened." duration="0"></k-toast>
                            ))}
                        </k-lite-frame>
                    </Demo>
                </k-section>
                <k-section label="Title and body" link:path gap="card" flex="column">
                    <p>Populate the default slot to give the toast body rich content.</p>
                    <Demo block>
                        <k-toast label="Backups" duration="0">
                            The last backup <strong>finished</strong> an hour ago.
                        </k-toast>
                    </Demo>
                </k-section>
                <k-section label="Timing" link:path gap="card" flex="column">
                    <p>
                        A toast closes after its <k-code>[duration]</k-code>. Hovering or focusing it pauses the
                        countdown, and after you leave it stays for at least <k-code>--k-toast-leave-duration</k-code>.
                    </p>
                    <Demo block>
                        <k-button
                            variant="border"
                            onclick="
    const toast = document.createElement('k-toast');
    toast.template = 'success';
    toast.body = 'Saved'; this.after(toast);
"
                        >
                            Show a toast
                        </k-button>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection events={[{ family: "off", subject: "toast", wording: OPEN_CLOSE }]} />

            <PassiveSection
                behaviors={[
                    {
                        active: (
                            <>
                                The close button, the countdown or a <k-code>k:trigger:off</k-code> event fires{" "}
                                <k-code>k:before:off</k-code>, fires <k-code>k:after:off</k-code> and removes the toast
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

            <VariablesSection component="toast" />
        </Layout>
    );
}
