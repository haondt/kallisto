import { AttributesSection } from "../../components/attributes-section.tsx";
import { ComponentTitle } from "../../components/component-title.tsx";
import { Demo } from "../../components/demo.tsx";
import { EventsSection } from "../../components/events-section/events-section.tsx";
import { ImportSection } from "../../components/import-section.tsx";
import { PartsSection } from "../../components/parts-section.tsx";
import { PassiveSection } from "../../components/passive-section.tsx";
import { SlotsSection } from "../../components/slots-section.tsx";
import { VariablesSection } from "../../components/variables-section.tsx";
import { OPEN_CLOSE } from "../../domain/dialog.ts";
import { Layout } from "../../layout.tsx";

const OPEN_DIALOG = "this.nextElementSibling.open = true";
const CLOSE_DIALOG = "this.closest('k-dialog').open = false";

export default function Dialog() {
    return (
        <Layout title="k-dialog" path="/overlays/dialog">
            <ComponentTitle component="dialog">
                <p>
                    A modal dialog shown over the page while <k-code>[open]</k-code>. The page behind it can't be
                    reached or scrolled.
                </p>
            </ComponentTitle>

            <Demo>
                <k-button variant="border" onclick={OPEN_DIALOG}>
                    Open dialog
                </k-button>
                <k-dialog label="Example" dismissible>
                    <k-frame flex="column" gap="line">
                        <p>Press Escape or click outside to close.</p>
                        <k-button variant="border" onclick={CLOSE_DIALOG}>
                            Close
                        </k-button>
                    </k-frame>
                </k-dialog>
            </Demo>

            <ImportSection component="dialog" />
            <AttributesSection
                attributes={[
                    { name: "open", description: "Whether the dialog is showing" },
                    {
                        name: "dismissible",
                        description: "Lets Escape and a click on the backdrop close it",
                    },
                    { name: "label", description: "The dialog's name, for assistive technology" },
                ]}
            />

            <SlotsSection slots={[{ description: "The content" }]} />

            <PartsSection parts={[{ name: "dialog", description: "The native dialog element" }]} />

            <EventsSection events={[{ family: "on-off", subject: "dialog", wording: OPEN_CLOSE }]} />

            <PassiveSection
                behaviors={[
                    {
                        active: (
                            <>
                                A <k-code>k:trigger:on</k-code>, <k-code>k:trigger:off</k-code> or{" "}
                                <k-code>k:trigger:toggle</k-code> event sent to the dialog opens or closes it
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
                                <k-code>Escape</k-code> or a click on the backdrop fires <k-code>k:before:off</k-code>,
                                removes <k-code>[open]</k-code> and fires <k-code>k:after:off</k-code>
                            </>
                        ),
                        passive: (
                            <>
                                Fires <k-code>k:before:off</k-code> only, and stays open until the owner removes{" "}
                                <k-code>[open]</k-code>
                            </>
                        ),
                    },
                ]}
            />

            <VariablesSection component="dialog" />
        </Layout>
    );
}
