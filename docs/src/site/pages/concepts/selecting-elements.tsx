import { Layout } from "../../layout.tsx";

export default function SelectingElements() {
    return (
        <Layout title="Selecting elements" path="/concepts/selecting-elements">
            <k-frame flex="column" gap="panel" padding="card">
                <k-section variant="title" label="Selecting elements">
                    <p>Tools for searching the DOM.</p>
                </k-section>

                <k-section label="Plain selectors" link indent:desktop flex="column" gap="article">
                    <p>
                        A CSS selector with no keyword is matched against the root of the component's tree. This means
                        selectors cannot cross between shadow roots, or across the light DOM / shadow DOM boundary. For
                        the most part you shouldn't have to worry about this, beyond the fact that in most cases a
                        selector won't reach a component's internal (shadow-DOM) elements.
                    </p>
                    <k-code-block
                        language="html"
                        code={`<k-button id="save-button">Save</k-button>
<k-tooltip anchor="#save-button" text="Save"></k-tooltip>`}
                    />
                    <p>
                        A bare selector will return all the elements that it matches. Whether that is valid or not
                        depends on the component.
                    </p>
                </k-section>

                <k-section label="Extended selectors" link indent:desktop flex="column" gap="article">
                    <p>
                        Some components will use "extended selectors" in their attributes. This is simply a css selector
                        that has been enhanced with some extra keywords. It is not interchangeable with{" "}
                        <a href="https://four.htmx.org/docs#targeting-with-extended-selectors">
                            htmx extended selectors
                        </a>
                        , but it is similar in spirit.
                    </p>
                    <k-code-block
                        language="html"
                        code={`<k-button>Save</k-button>
<k-tooltip anchor="previous k-button" text="Save"></k-tooltip>`}
                    />

                    <k-section label="Keywords" flex="column" gap="card">
                        <p>
                            A keyword can be placed before the CSS selector to modify the search or prune its results.
                            Keywords can also be given with no selector, in which case they consider the selector to be
                            "match anything".
                        </p>
                        <k-code-block
                            language="html"
                            code={`<k-button id="save-button">
  Save
  <k-tooltip anchor="parent" text="Save"></k-tooltip>
</k-button>`}
                        />
                        <k-table>
                            <k-thead>
                                <k-tr>
                                    <k-th>Keyword</k-th>
                                    <k-th grow>Search modification</k-th>
                                    <k-th grow>Result modification</k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                <k-tr>
                                    <k-td>
                                        <k-code>parent</k-code>
                                    </k-td>
                                    <k-td>Direct parent only</k-td>
                                    <k-td></k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>ancestor</k-code>
                                    </k-td>
                                    <k-td>Ancestors only, nearest first</k-td>
                                    <k-td>First match only</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>ancestors</k-code>
                                    </k-td>
                                    <k-td>Ancestors only</k-td>
                                    <k-td>Nearest first</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>child</k-code>
                                    </k-td>
                                    <k-td>Direct children only</k-td>
                                    <k-td>First match only</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>children</k-code>
                                    </k-td>
                                    <k-td>Direct children only</k-td>
                                    <k-td></k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>descendant</k-code>
                                    </k-td>
                                    <k-td>Descendants only</k-td>
                                    <k-td>The first match only, in document order</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>descendants</k-code>
                                    </k-td>
                                    <k-td>Descendants only</k-td>
                                    <k-td></k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>sibling</k-code>
                                    </k-td>
                                    <k-td>Siblings only</k-td>
                                    <k-td>First match only</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>siblings</k-code>
                                    </k-td>
                                    <k-td>Siblings only</k-td>
                                    <k-td></k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>senior</k-code>
                                    </k-td>
                                    <k-td>Siblings before the element only, nearest first</k-td>
                                    <k-td>First match only</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>seniors</k-code>
                                    </k-td>
                                    <k-td>Siblings before the element only</k-td>
                                    <k-td>Nearest first</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>junior</k-code>
                                    </k-td>
                                    <k-td>Siblings after the element only</k-td>
                                    <k-td>First match only</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>juniors</k-code>
                                    </k-td>
                                    <k-td>Siblings after the element only</k-td>
                                    <k-td></k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>next</k-code>
                                    </k-td>
                                    <k-td>
                                        Start the search after the element, in document order, skipping its descendants
                                    </k-td>
                                    <k-td>First match only</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>previous</k-code>
                                    </k-td>
                                    <k-td>
                                        Start the search before the element, working backwards, skipping its ancestors
                                    </k-td>
                                    <k-td>First match only</k-td>
                                </k-tr>
                            </k-tbody>
                        </k-table>
                    </k-section>
                </k-section>
            </k-frame>
        </Layout>
    );
}
