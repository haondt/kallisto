import { AttributesSection, VARIANT_DESCRIPTION } from "../../components/attributes-section.tsx";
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

export default function A() {
    return (
        <Layout title="k-a" path="/components/a">
            <ComponentTitle component="a" />

            <Demo>
                <k-a>
                    <a href="#">See pricing</a>
                </k-a>
            </Demo>

            <ImportSection component="a" />
            <AttributesSection
                attributes={[
                    {
                        name: "variant",
                        values: [
                            "ghost",
                            "underline",
                            "plain",
                            "button:fill",
                            "button:ghost",
                            "button:outline",
                            "button:border",
                            "button:borderless",
                        ],
                        default: "ghost",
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
                            "warning",
                            "secret",
                        ],
                        default: "accent",
                        description: "What color to use for styling",
                    },
                ]}
            />

            <SlotsSection
                slots={[
                    {
                        description: (
                            <>
                                The <k-code safe>{"<a>"}</k-code> to style
                            </>
                        ),
                    },
                ]}
            />

            <PartsSection parts={[]} />

            <UsageSection>
                <k-section label="Variants and colors" link:path gap="card" flex="column">
                    <p>
                        The <k-code>[variant]</k-code> and <k-code>[color]</k-code> attributes can be combined to
                        produce a number of different styles.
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
                                        <k-code>warning</k-code>
                                    </k-th>
                                    <k-th>
                                        <k-code>secret</k-code>
                                    </k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                <k-tr>
                                    <k-td>
                                        <k-code>ghost</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="ghost" color="text-strong">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="ghost" color="text">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="ghost" color="text-weak">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="ghost" color="primary">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="ghost" color="accent">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="ghost" color="danger">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="ghost" color="success">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="ghost" color="warning">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="ghost" color="secret">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>underline</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="underline" color="text-strong">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="underline" color="text">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="underline" color="text-weak">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="underline" color="primary">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="underline" color="accent">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="underline" color="danger">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="underline" color="success">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="underline" color="warning">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="underline" color="secret">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>plain</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="plain" color="text-strong">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="plain" color="text">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="plain" color="text-weak">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="plain" color="primary">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="plain" color="accent">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="plain" color="danger">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="plain" color="success">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="plain" color="warning">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="plain" color="secret">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>button:fill</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:fill" color="text-strong">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:fill" color="text">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:fill" color="text-weak">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:fill" color="primary">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:fill" color="accent">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:fill" color="danger">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:fill" color="success">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:fill" color="warning">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:fill" color="secret">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>button:ghost</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:ghost" color="text-strong">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:ghost" color="text">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:ghost" color="text-weak">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:ghost" color="primary">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:ghost" color="accent">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:ghost" color="danger">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:ghost" color="success">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:ghost" color="warning">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:ghost" color="secret">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>button:outline</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:outline" color="text-strong">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:outline" color="text">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:outline" color="text-weak">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:outline" color="primary">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:outline" color="accent">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:outline" color="danger">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:outline" color="success">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:outline" color="warning">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:outline" color="secret">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>button:border</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:border" color="text-strong">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:border" color="text">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:border" color="text-weak">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:border" color="primary">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:border" color="accent">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:border" color="danger">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:border" color="success">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:border" color="warning">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:border" color="secret">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>button:borderless</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:borderless" color="text-strong">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:borderless" color="text">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:borderless" color="text-weak">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:borderless" color="primary">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:borderless" color="accent">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:borderless" color="danger">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:borderless" color="success">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:borderless" color="warning">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                    <k-td>
                                        <k-a variant="button:borderless" color="secret">
                                            <a href="#">anchor</a>
                                        </k-a>
                                    </k-td>
                                </k-tr>
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection events={[]} />

            <PassiveSection behaviors={[]} />

            <VariablesSection component="a" />
        </Layout>
    );
}
