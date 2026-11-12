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

export default function SkeletonCard() {
    return (
        <Layout title="k-skeleton-card" path="/components/skeleton-card">
            <k-frame flex="column" gap="panel">
                <ComponentTitle component="skeleton-card">
                    <p>A card-shaped placeholder to show while the content of a card loads.</p>
                </ComponentTitle>

                <Demo block>{`
                    <k-skeleton-card>Loading...</k-skeleton-card>
                `}</Demo>

                <ImportSection component="skeleton-card" />
                <AttributesSection attributes={[]} />

                <SlotsSection slots={[{ description: "The placeholder content" }]} />

                <PartsSection parts={[{ name: "frame", description: "The placeholder's frame" }]} />

                <EventsSection events={[]} />

                <PassiveSection behaviors={[]} />

                <VariablesSection component="skeleton-card" />
            </k-frame>
        </Layout>
    );
}
