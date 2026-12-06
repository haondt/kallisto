import { Layout } from "../../layout.tsx";

export default function Fonts() {
    return (
        <Layout title="Fonts" path="/styling/fonts">
            <k-section variant="title" label="Fonts">
                <p>Kallisto has a default font stack, but doesn't ship with any of its own fonts.</p>
            </k-section>

            <k-section label="Font tokens" link indent:desktop flex="column" gap="card">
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
                                <k-code>--k-font-family</k-code>
                            </k-td>
                            <k-td>
                                <k-code>
                                    "Inter Variable", "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif
                                </k-code>
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>--k-monospace-fonts</k-code>
                            </k-td>
                            <k-td>
                                <k-code>
                                    "Source Code Pro Variable", "Source Code Pro", ui-monospace, "SF Mono", Menlo,
                                    Consolas, monospace
                                </k-code>
                            </k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
            </k-section>

            <k-section label="Supplying fonts" link indent:desktop flex="column" gap="card">
                <p>
                    One option for sourcing your fonts is <a href="https://fontsource.org">Fontsource</a>, who publish
                    fonts as npm packages.
                </p>
                <k-section label="CDN">
                    <k-code-block
                        language="html"
                        controls="copy"
                        code={`
                            <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@fontsource-variable/inter/latest/index.css">
                            <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@fontsource-variable/source-code-pro/latest/index.css">
                        `}
                    />
                </k-section>
                <k-section label="Bundler" flex="column" gap="line">
                    <k-code-block
                        language="shell"
                        controls="copy"
                        code={`
                            bun add @fontsource-variable/inter @fontsource-variable/source-code-pro
                        `}
                    />
                    <k-code-block
                        language="javascript"
                        controls="copy"
                        code={`
                            import "@fontsource-variable/inter";
                            import "@fontsource-variable/source-code-pro";
                        `}
                    />
                </k-section>
            </k-section>
        </Layout>
    );
}
