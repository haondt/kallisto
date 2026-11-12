import { Layout } from "../../layout.tsx";

export default function MorphSwaps() {
    return (
        <Layout title="Morph swaps" path="/htmx/morph-swaps">
            <k-frame flex="column" gap="panel" padding="card">
                <k-section variant="title" label="Morph swaps">
                    <p>How components behave when htmx reuses them.</p>
                </k-section>

                <k-frame flex="column" gap="article">
                    <p>
                        A morph swap (
                        <a href="https://four.htmx.org/reference/attributes/hx-swap#outermorph">
                            <k-code>outerMorph</k-code>
                        </a>
                        ,{" "}
                        <a href="https://four.htmx.org/reference/attributes/hx-swap#innermorph">
                            <k-code>innerMorph</k-code>
                        </a>
                        ) keeps the elements it can and changes them to match the response. A kept element is not
                        created again, and any attribute that the response doesn't have is removed from it. Components
                        restore what the morph disturbed at the points below, so a morphed page behaves like one that
                        was loaded fresh.
                    </p>
                    <k-table maxwidth="full">
                        <k-thead>
                            <k-tr>
                                <k-th>When</k-th>
                                <k-th grow>The component will</k-th>
                            </k-tr>
                        </k-thead>
                        <k-tbody>
                            <k-tr>
                                <k-td>an attribute is removed</k-td>
                                <k-td>
                                    restore that attribute's default value, such as <k-code>bottom</k-code> for the{" "}
                                    <k-code>[placement]</k-code> of a <k-code safe>{"<k-menu>"}</k-code>
                                </k-td>
                            </k-tr>
                            <k-tr>
                                <k-td>
                                    <k-code>htmx:after:settle</k-code>, once for each swapped target
                                </k-td>
                                <k-td>
                                    add back the attributes it sets on itself, such as <k-code>[role]</k-code>,{" "}
                                    <k-code>[tabindex]</k-code>, <k-code>[aria-sort]</k-code>
                                </k-td>
                            </k-tr>
                            <k-tr>
                                <k-td>
                                    <k-code>htmx:finally:swap</k-code>, once for each swap
                                </k-td>
                                <k-td>
                                    look up the elements it refers to by selector again, such as the anchor of a{" "}
                                    <k-code safe>{"<k-menu>"}</k-code>
                                </k-td>
                            </k-tr>
                        </k-tbody>
                    </k-table>
                    <p>
                        As a last resort, htmx offers a number of escape hatches, namely{" "}
                        <a href="https://four.htmx.org/reference/attributes/hx-morph-skip">
                            <k-code>[hx-morph-skip]</k-code>
                        </a>{" "}
                        and{" "}
                        <a href="https://four.htmx.org/reference/attributes/hx-preserve">
                            <k-code>[hx-preserve]</k-code>
                        </a>{" "}
                        if you want to skip the swap completely, or resorting to a simple <k-code>innerHTML</k-code> or{" "}
                        <k-code>outerHTML</k-code> swap.
                    </p>
                </k-frame>
            </k-frame>
        </Layout>
    );
}
