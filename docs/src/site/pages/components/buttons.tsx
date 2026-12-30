import { AttributesSection } from "../../components/attributes-section.tsx";
import { ComponentTag } from "../../components/component-tag.tsx";
import { ComponentTitle } from "../../components/component-title.tsx";
import { Demo } from "../../components/demo.tsx";
import { EventsSection } from "../../components/events-section/events-section.tsx";
import { ImportSection } from "../../components/import-section.tsx";
import { PartsSection } from "../../components/parts-section.tsx";
import { PassiveSection } from "../../components/passive-section.tsx";
import { SlotsSection } from "../../components/slots-section.tsx";
import { VariablesSection } from "../../components/variables-section.tsx";
import { Layout } from "../../layout.tsx";

export default function Buttons() {
    return (
        <Layout title="k-buttons" path="/components/buttons">
            <ComponentTitle component="buttons" />

            <Demo block>
                <k-buttons>
                    <k-button>Cancel</k-button>
                    <k-button color="primary">Save</k-button>
                </k-buttons>
            </Demo>

            <ImportSection component="buttons" />
            <AttributesSection component="buttons" />

            <SlotsSection
                slots={[
                    {
                        description: (
                            <>
                                The <ComponentTag component="button" /> elements in the row
                            </>
                        ),
                    },
                ]}
            />

            <PartsSection parts={[]} />

            <EventsSection events={[]} />

            <PassiveSection behaviors={[]} />

            <VariablesSection component="buttons" />
        </Layout>
    );
}
