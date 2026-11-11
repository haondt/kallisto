import { Layout } from "../../layout.tsx";

export default function PassiveComponents() {
    return (
        <Layout title="Passive components" path="/concepts/passive-components">
            <k-frame flex="column" gap="panel" padding="card">
                <k-section variant="title" label="Passive components">
                    <p>Turning off a component's built-in behavior.</p>
                </k-section>

                <k-frame flex="column" gap="article">
                    <p>
                        <k-code>[passive]</k-code> disables mutating behavior, such as a{" "}
                        <k-code safe>{"<k-section>"}</k-code> collapsing when its header is clicked, or a{" "}
                        <k-code safe>{"<k-table>"}</k-code> sorting its rows. Use <k-code>[passive]</k-code> when you
                        want to handle operating the component, but still want Kallisto to handle the internals. For
                        example, a passive <k-code safe>{"<k-menu>"}</k-code> won't close when you click out of it, but
                        it will reposition the menu according to its <k-code>[noflip]</k-code> attribute.
                    </p>
                    <p>
                        Most passive components still emit events that signal when they would have done some mutation. A
                        passive <k-code safe>{"<k-menu>"}</k-code> will still emit a <k-code>k:before:off</k-code>
                        when the user attempts to click out of it. You can hook into these events from your own code.
                    </p>
                    <p>
                        The exact effect differs between components, and is listed under "Passive behavior" on the
                        component's page.
                    </p>
                    <k-code-block
                        language="html"
                        controls="copy"
                        code={`<k-section label="Details" collapsible passive>...</k-section>`}
                    />
                    <k-table>
                        <k-thead>
                            <k-tr>
                                <k-th>Attribute</k-th>
                                <k-th grow>Makes passive</k-th>
                            </k-tr>
                        </k-thead>
                        <k-tbody>
                            <k-tr>
                                <k-td>
                                    <k-code>[passive]</k-code>
                                </k-td>
                                <k-td>The component</k-td>
                            </k-tr>
                            <k-tr>
                                <k-td>
                                    <k-code>[passive:inherited]</k-code>
                                </k-td>
                                <k-td>The component and every component inside it</k-td>
                            </k-tr>
                        </k-tbody>
                    </k-table>
                </k-frame>
            </k-frame>
        </Layout>
    );
}
