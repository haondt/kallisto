import { url } from "../../../config.ts";
import { ComponentTag } from "../../components/component-tag.tsx";
import { Layout } from "../../layout.tsx";

export default function PassiveComponents() {
    return (
        <Layout title="Passive components" path="/concepts/passive-components">
            <k-section variant="title" label="Passive components">
                <p>Turning off a component's built-in behavior.</p>
            </k-section>

            <k-section flex="column" gap="line">
                <p>
                    When <k-code>[passive]</k-code>, a components stops responding to interactions, but continues to
                    reflect its attributes. For example, a <k-code>[passive]</k-code>{" "}
                    <ComponentTag component="section" /> won't collapse when its header is clicked, but it will if you
                    add the <k-code>[collapsed]</k-code> attribute.
                    <k-code>[passive]</k-code> components do not respond to{" "}
                    <a hx-boost="true" href={url("concepts/events/#before-after-and-trigger-events")}>
                        trigger events
                    </a>
                    . Use <k-code>[passive]</k-code> when you want to handle triggering the action yourself, but want
                    Kallisto to reconcile the state.
                </p>
                <p>
                    Most passive components still emit events that signal when they would have done some mutation. A
                    passive <ComponentTag component="menu" /> will still emit a <k-code>k:before:off</k-code>
                    when the user attempts to click out of it. You can hook into these events from your own code. The
                    exact effect differs between components, and is listed under "Passive behavior" on the component's
                    page.
                </p>
            </k-section>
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
        </Layout>
    );
}
