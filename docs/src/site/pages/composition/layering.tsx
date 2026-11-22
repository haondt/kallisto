import { ComponentTag } from "../../components/component-tag.tsx";
import { Layout } from "../../layout.tsx";

export default function Layering() {
    return (
        <Layout title="Layering" path="/composition/layering">
            <k-section variant="title" label="Layering">
                <p>How the page's regions stack, and where to put elements that float.</p>
            </k-section>

            <k-section label="Page layers" link indent:desktop flex="column" gap="card">
                <p>
                    <ComponentTag component="page" /> uses an isolated <k-code>z-index</k-code> context, so nothing
                    inside it competes with the rest of your document. The regions that stay in view sit on these
                    layers:
                </p>
                <k-table maxwidth="shrink">
                    <k-thead>
                        <k-tr>
                            <k-th>Region</k-th>
                            <k-th>z-index</k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td>
                                <k-code>header</k-code>, <k-code>subheader</k-code>, <k-code>main-header</k-code> and{" "}
                                <k-code>dock</k-code>
                            </k-td>
                            <k-td>10</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>main-dock</k-code>
                            </k-td>
                            <k-td>20</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>sidebar</k-code> and <k-code>aside</k-code>
                            </k-td>
                            <k-td>30</k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
                <p>
                    The main area (default slot) is isolated as well, so anything inside it, stays under the regions
                    above.
                </p>
            </k-section>

            <k-section label="The top layer" link indent:desktop flex="column" gap="card">
                <p>
                    Menu (via{" "}
                    <a href="https://developer.mozilla.org/en-US/docs/Web/API/Popover_API">
                        <k-code>[popover]</k-code>
                    </a>
                    ) and modal (via{" "}
                    <a href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog">
                        <k-code safe>{"<dialog>"}</k-code>
                    </a>
                    ) components ignore z-index. They stack in the order they were shown, above everything that isn't in
                    the top layer. To put an element of your own above existing components, make it a{" "}
                    <k-code>[popover]</k-code> element or a <k-code safe>{"<dialog>"}</k-code>, and show it after the
                    others.
                </p>
            </k-section>
        </Layout>
    );
}
