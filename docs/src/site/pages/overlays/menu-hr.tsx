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

export default function MenuHr() {
    return (
        <Layout title="k-menu-hr" path="/overlays/menu-hr">
            <k-frame flex="column" gap="panel">
                <ComponentTitle component="menu-hr">
                    <p>A divider between groups of items in a menu.</p>
                </ComponentTitle>

                <Demo>{`
                    <k-menu toggle="click">
                        <k-button slot="anchor" variant="border">File</k-button>
                        <k-menu-item>New</k-menu-item>
                        <k-menu-item>Open</k-menu-item>
                        <k-menu-hr></k-menu-hr>
                        <k-menu-item>Exit</k-menu-item>
                    </k-menu>
                `}</Demo>

                <ImportSection component="menu-hr" />
                <AttributesSection attributes={[]} />
                <SlotsSection slots={[]} />

                <PartsSection parts={[{ name: "hr", description: "The line" }]} />

                <EventsSection events={[]} />

                <PassiveSection behaviors={[]} />

                <VariablesSection component="menu-hr" />
            </k-frame>
        </Layout>
    );
}
