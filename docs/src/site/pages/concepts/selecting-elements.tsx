import { Layout } from "../../layout.tsx";

export default function SelectingElements() {
    return (
        <Layout title="Selecting elements" path="/concepts/selecting-elements">
            <k-frame flex="column" gap="panel" padding="card">
                <k-section variant="title" label="Selecting elements">
                    <p>How an attribute that points at another element finds it.</p>
                </k-section>

                <k-section label="Extended selectors" indent:desktop flex="column" gap="article">
                    <p>
                        An extended selector is a CSS selector, or one that starts with a keyword and searches from the
                        element that has the attribute. For example, <k-code>[anchor]</k-code> on{" "}
                        <k-code safe>{"<k-tooltip>"}</k-code> takes one.
                    </p>
                    <k-code-block
                        language="html"
                        controls="copy"
                        code={`<k-button>Save</k-button>
<k-tooltip anchor="previous k-button" text="Save"></k-tooltip>`}
                    />

                    <k-section label="Plain selectors" flex="column" gap="card">
                        <p>
                            A selector with no keyword is matched against the tree the element is in: the page, or the
                            shadow root of the component that contains it. Elements inside another component's shadow
                            root can't be selected.
                        </p>
                    </k-section>

                    <k-section label="Keywords" flex="column" gap="card">
                        <p>
                            A keyword, then a selector, searches from the element itself. A keyword with no selector
                            matches any element.
                        </p>
                        <k-table>
                            <k-thead>
                                <k-tr>
                                    <k-th>Keyword</k-th>
                                    <k-th grow>Finds</k-th>
                                    <k-th>Without a selector</k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                <k-tr>
                                    <k-td>
                                        <k-code>parent</k-code>
                                    </k-td>
                                    <k-td>The parent, when it matches</k-td>
                                    <k-td>The parent</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>ancestor</k-code>
                                    </k-td>
                                    <k-td>The nearest ancestor that matches</k-td>
                                    <k-td>The parent</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>ancestors</k-code>
                                    </k-td>
                                    <k-td>Every ancestor that matches, nearest first</k-td>
                                    <k-td>Every ancestor</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>child</k-code>
                                    </k-td>
                                    <k-td>The first direct child that matches</k-td>
                                    <k-td>The first child</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>children</k-code>
                                    </k-td>
                                    <k-td>Every direct child that matches</k-td>
                                    <k-td>Every child</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>descendant</k-code>
                                    </k-td>
                                    <k-td>The first match anywhere inside, in document order</k-td>
                                    <k-td>The first child</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>descendants</k-code>
                                    </k-td>
                                    <k-td>Every match anywhere inside, in document order</k-td>
                                    <k-td>Every descendant</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>next</k-code>
                                    </k-td>
                                    <k-td>
                                        The first match after the element and everything inside it, in document order
                                    </k-td>
                                    <k-td>The next sibling</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>previous</k-code>
                                    </k-td>
                                    <k-td>
                                        The nearest match before the element, in document order, other than its
                                        ancestors
                                    </k-td>
                                    <k-td>The previous sibling</k-td>
                                </k-tr>
                            </k-tbody>
                        </k-table>
                    </k-section>
                </k-section>
            </k-frame>
        </Layout>
    );
}
