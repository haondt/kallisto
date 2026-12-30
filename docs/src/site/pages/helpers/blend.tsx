import { url } from "../../../config.ts";
import { Demo } from "../../components/demo.tsx";
import { LayoutDemoCard } from "../../components/layout-demo-card.jsx";
import { Layout } from "../../layout.tsx";

const _FILLER_LINES = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth"];

export default function Blend() {
    return (
        <Layout title="Blend" path="/helpers/blend">
            <k-section variant="title" label="Blend">
                <p>
                    Fade content that scrolls under an element. Included with the other{" "}
                    <a hx-boost="true" href={url("helpers/utilities")}>
                        utility classes
                    </a>
                    .
                </p>
            </k-section>

            <Demo block>
                <div class="overflow-y-auto" style="height: 10rem;">
                    <div class="sticky blend-shadow-top bg-background mb-blend z-1">
                        <LayoutDemoCard color="background" padding="r">
                            <k-code>.blend-shadow-top</k-code>
                        </LayoutDemoCard>
                    </div>
                    <LayoutDemoCard padding="r" striped>
                        <div style="height:15rem;">Content</div>
                    </LayoutDemoCard>
                    <div class="sticky-bottom blend-shadow-bottom bg-background mt-blend z-1">
                        <LayoutDemoCard color="background" padding="r">
                            <k-code>.blend-shadow-bottom</k-code>
                        </LayoutDemoCard>
                    </div>
                </div>
            </Demo>

            <k-section label="Classes" link indent:desktop flex="column" gap="card">
                <k-table>
                    <k-thead>
                        <k-tr>
                            <k-th wrap="nowrap">Class</k-th>
                            <k-th grow>Description</k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td>
                                <k-code>.blend-shadow-top</k-code>
                            </k-td>
                            <k-td>Puts a fade on the bottom edge of the element</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>.blend-shadow-bottom</k-code>
                            </k-td>
                            <k-td>Puts a fade on the top edge of the element</k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
            </k-section>

            <k-section label="Usage" link indent:desktop flex="column" gap="card">
                <p>
                    Generally speaking, you will probably want to use the <k-code>.blend-*</k-code> classes in
                    combination with the following utility classes to get the full effect. As in the above example, you
                    will want three elements in a scrolling container.
                </p>
                <k-table>
                    <k-thead>
                        <k-tr>
                            <k-th>Element</k-th>
                            <k-th wrap="nowrap">Class</k-th>
                            <k-th grow>Purpose</k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td rowspan="2">Top</k-td>
                            <k-td>
                                <k-code>.mb-blend</k-code>
                            </k-td>
                            <k-td>
                                Puts a margin on the bottom edge of the element, so the top edge of the content is not
                                faded at rest
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>.sticky</k-code>
                            </k-td>
                            <k-td>Sticks the element to the top of the scroller</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td rowspan="2">Bottom</k-td>
                            <k-td>
                                <k-code>.mt-blend</k-code>
                            </k-td>
                            <k-td>
                                Puts a margin on the top edge of the element, so the bottom edge of the content is not
                                faded at rest
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>.sticky-bottom</k-code>
                            </k-td>
                            <k-td>Sticks the element to the bottom of the scroller</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td rowspan="2">Top and bottom</k-td>
                            <k-td>
                                <k-code>.bg-background</k-code>
                            </k-td>
                            <k-td>Gives the element a solid background to cover the content past the fade</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>.z-1</k-code>
                            </k-td>
                            <k-td>
                                Sets the z-index to 1 so the element appears on top of the content, assuming the content
                                has no z-index
                            </k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
            </k-section>

            <k-section label="Variables" link indent:desktop flex="column" gap="card">
                <k-table>
                    <k-thead>
                        <k-tr>
                            <k-th wrap="nowrap">Variable</k-th>
                            <k-th grow>Default</k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td>
                                <k-code>--k-blend-height</k-code>
                            </k-td>
                            <k-td>
                                <k-code>--k-spacing-base</k-code>
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>--k-blend-box-shadow-color</k-code>
                            </k-td>
                            <k-td>
                                <k-code>--k-color-background</k-code>
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>--k-blend-box-shadow-blur</k-code>
                            </k-td>
                            <k-td>
                                <k-code>--k-blend-height * 0.5625</k-code>
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>--k-blend-box-shadow-spread</k-code>
                            </k-td>
                            <k-td>
                                <k-code>--k-blend-height * 0.625</k-code>
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>--k-blend-box-shadow-h-offset</k-code>
                            </k-td>
                            <k-td>
                                <k-code>0</k-code>
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>--k-blend-box-shadow-v-offset</k-code>
                            </k-td>
                            <k-td>
                                <k-code>0</k-code>
                            </k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
            </k-section>
        </Layout>
    );
}
