import { ComponentTag } from "../../components/component-tag.tsx";
import { Layout } from "../../layout.tsx";

export default function Breakpoints() {
    return (
        <Layout title="Breakpoints" path="/styling/breakpoints">
            <k-section variant="title" label="Breakpoints">
                <p>How components change with the width of the viewport.</p>
            </k-section>

            <k-section label="Devices" link indent:desktop flex="column" gap="card">
                <p>
                    Some components will act differently based on which device they think they are on. There are two
                    possible devices, which are detected based on the viewport width.
                </p>
                <k-table maxwidth="shrink">
                    <k-thead>
                        <k-tr>
                            <k-th>Device</k-th>
                            <k-th>Viewport</k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td>
                                <k-code>mobile</k-code>
                            </k-td>
                            <k-td safe>{"<"} 1025px wide</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>desktop</k-code>
                            </k-td>
                            <k-td>≥ 1025px wide</k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
            </k-section>

            <k-section label="Overriding the device" link indent:desktop flex="column" gap="card">
                <p>
                    The <k-code>[device]</k-code> attribute can be used to force a component to act like it is on the
                    given device, regardless of the viewport width. <k-code>[device:inherited]</k-code> is applied to
                    its descendants as well.
                </p>
                <k-code-block language="html" controls="copy" code={`<k-page device:inherited="mobile">...</k-page>`} />
                <k-table>
                    <k-thead>
                        <k-tr>
                            <k-th>Attribute value</k-th>
                            <k-th grow>Applied device</k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td>
                                <k-code>mobile</k-code>
                            </k-td>
                            <k-td>Mobile</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>desktop</k-code>
                            </k-td>
                            <k-td>Desktop</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>auto</k-code>
                            </k-td>
                            <k-td>
                                Computes the device from the viewport width. This allows a component to revert an
                                ancestors <k-code>[device:inherited]</k-code>.
                            </k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
                <p>
                    The device can also be supplied by the dedicated <ComponentTag component="device" /> component,
                    which acts the same as <k-code>[device:inherited]</k-code>.
                </p>
                <k-code-block
                    language="html"
                    controls="copy"
                    code={`<k-device value="mobile">
  <div>...</div>
</k-device>`}
                />
            </k-section>
        </Layout>
    );
}
