import { Layout } from "../../layout.tsx";

export default function MorphSwaps() {
    return (
        <Layout title="Morph swaps" path="/htmx/morph-swaps">
            <k-section variant="title" label="Morph swaps">
                <p>How components behave when htmx reuses them.</p>
            </k-section>

            <k-frame flex="column" gap="article">
                <p>
                    Morph swaps (
                    <a href="https://four.htmx.org/reference/attributes/hx-swap#outermorph">
                        <k-code>outerMorph</k-code>
                    </a>
                    ,{" "}
                    <a href="https://four.htmx.org/reference/attributes/hx-swap#innermorph">
                        <k-code>innerMorph</k-code>
                    </a>
                    ) modify elements in-place where possible. This can un-do some of the setup behavior components do
                    when they are first upgraded, so Kallisto implements some safeguards. The behaviors below run on
                    components that are already upgraded, after htmx morphs them.
                </p>
                <k-table maxwidth="full">
                    <k-thead>
                        <k-tr>
                            <k-th>Trigger</k-th>
                            <k-th grow>Behavior</k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td>
                                <k-code>htmx:after:settle</k-code>
                            </k-td>
                            <k-td>The component will restore any attributes it usually sets on itself initially</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>htmx:finally:swap</k-code>
                            </k-td>
                            <k-td>The component will regenerate any stored references it has to other elements</k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
                <div>
                    <p>As a last resort, htmx offers a number of escape hatches:</p>
                    <ul class="list">
                        <li>
                            <a href="https://four.htmx.org/reference/attributes/hx-morph-skip">
                                <k-code>[hx-morph-skip]</k-code>
                            </a>
                            ,{" "}
                            <a href="https://four.htmx.org/reference/attributes/hx-preserve">
                                <k-code>[hx-preserve]</k-code>
                            </a>
                            : skip the swap completely
                        </li>
                        <li>
                            <k-code>innerHTML</k-code>, <k-code>outerHTML</k-code>: non-morphing swaps
                        </li>
                    </ul>
                </div>
            </k-frame>
        </Layout>
    );
}
