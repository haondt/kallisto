import { url } from "../../../config.ts";
import { Layout } from "../../layout.tsx";

export default function Events() {
    return (
        <Layout title="Events" path="/concepts/events">
            <k-section variant="title" label="Events">
                Event families and paradigms that are shared across Kallisto components.
            </k-section>

            <k-section label="All events" link flex="column" gap="line" indent:desktop>
                <p>
                    Every event has <k-code>detail.source</k-code>, which is the element that sent it. The field is
                    optional, consumers may omit it.
                </p>
                <p>Events pass through shadow roots, so a listener outside a component can hear its events.</p>
            </k-section>

            <k-section label="Before, after and trigger events" link flex="column" gap="line" indent:desktop>
                <p>
                    Some processes, such as components responding to user input, are gated by request and response
                    events. A <k-code>k:before:*</k-code> signals an action is going to be taken, and a{" "}
                    <k-code>k:after:*</k-code>
                    signals an action was taken. A<k-code>k:trigger:*</k-code> may be provided to allow the action to be
                    triggered programatically.
                </p>
                <k-table maxwidth="full">
                    <k-thead>
                        <k-tr>
                            <k-th></k-th>
                            <k-th>Description</k-th>
                            <k-th>Cancelable</k-th>
                            <k-th>
                                <a hx-boost="true" href={url("concepts/passive-components")}>
                                    <k-code>[passive]</k-code>
                                </a>{" "}
                                behavior
                            </k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td>
                                <k-code>k:before:*</k-code>
                            </k-td>
                            <k-td>Fires before the action.</k-td>
                            <k-td>Yes. Cancelling prevents the action from being taken.</k-td>
                            <k-td>
                                Emitted regardless of <k-code>[passive]</k-code>.
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>k:after:*</k-code>
                            </k-td>
                            <k-td>Fires after the action.</k-td>
                            <k-td>No</k-td>
                            <k-td>
                                Since <k-code>[passive]</k-code> components do not act on their own, they do not emit{" "}
                                <k-code>k:after:*</k-code> events.
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>k:trigger:*</k-code>
                            </k-td>
                            <k-td>
                                Sent to a component to trigger the action programatically. Must be sent directly,
                                bubbled events are ignored.
                            </k-td>
                            <k-td>No</k-td>
                            <k-td>Ignored.</k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
            </k-section>

            <k-section label="Readiness" link flex="column" gap="line" indent:desktop>
                <p>
                    Every component fires <k-code>k:after:ready</k-code> once, after its first render. It also gets the{" "}
                    <k-code>:state(ready)</k-code> custom state at that moment, so a stylesheet can tell a component
                    that has rendered from one that has not.
                </p>
                <k-code-block
                    language="js"
                    controls="copy"
                    code={`card.addEventListener("k:after:ready", () => console.log("rendered"));`}
                />
            </k-section>

            <k-section label="On/off state" link flex="column" gap="line" indent:desktop>
                <p>
                    <k-code>k:*:on</k-code> and <k-code>k:*:off</k-code> are for actions that reflect a binary "on" or
                    "off" state.
                    <k-code>k:*:toggle</k-code> is for taking the action inverse of the current state.
                </p>
                <k-table maxwidth="full">
                    <k-thead>
                        <k-tr>
                            <k-th></k-th>
                            <k-th grow>Description</k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td>
                                <k-code>k:before:on</k-code>, <k-code>k:after:on</k-code>, <k-code>k:trigger:on</k-code>
                            </k-td>
                            <k-td>Events for performing the "on" action.</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>k:before:off</k-code>, <k-code>k:after:off</k-code>,{" "}
                                <k-code>k:trigger:off</k-code>
                            </k-td>
                            <k-td>Events for performing the "off" action.</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>k:before:toggle</k-code>, <k-code>k:after:toggle</k-code>,{" "}
                                <k-code>k:trigger:toggle</k-code>
                            </k-td>
                            <k-td>
                                Events for performing the inverse of the current state: "on" if it is off, or "off" if
                                it is on. The before and after events carry a <k-code>detail.state</k-code>, which can
                                be
                                <k-code>"on"</k-code> or <k-code>"off"</k-code>, and reflects the desired and resultant
                                states, respectively.
                            </k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
                <p>
                    All of the above events have an optional <k-code>detail.reason</k-code>, which is a slug-like string
                    explaining the cause of the event (e.g. <k-code>"scroll"</k-code>).
                </p>
            </k-section>

            <k-section label="Selection" link flex="column" gap="line" indent:desktop>
                <p>
                    The <k-code>k:*:select</k-code> events are for marking an item in a list as active or inactive.
                </p>
                <k-table maxwidth="full">
                    <k-thead>
                        <k-tr>
                            <k-th></k-th>
                            <k-th grow>Description</k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td>
                                <k-code>k:before:select</k-code>, <k-code>k:after:select</k-code>
                            </k-td>
                            <k-td>
                                Events for selecting an item. The events carry a <k-code>detail.state</k-code> (
                                <k-code>"active"</k-code> or <k-code>"inactive"</k-code>), which reflect the desired and
                                resultant states of the item, respectively.
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>k:trigger:select</k-code>
                            </k-td>
                            <k-td>
                                Sent to a list to select items programmatically. <k-code>detail.state</k-code> is{" "}
                                <k-code>"active"</k-code> or <k-code>"inactive"</k-code>, and defaults to{" "}
                                <k-code>"active"</k-code>.
                            </k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
                <p>
                    All of the above events have a <k-code>detail.item</k-code>, which is the item being selected. In{" "}
                    <k-code>k:trigger:select</k-code>, it can also be an{" "}
                    <a hx-boost="true" href={url("concepts/selecting-elements")}>
                        extended selector
                    </a>{" "}
                    evaluated from the list, or an array of either.
                </p>
            </k-section>
        </Layout>
    );
}
