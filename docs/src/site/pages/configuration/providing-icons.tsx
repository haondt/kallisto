import { Layout } from "../../layout.tsx";

export default function ProvidingIcons() {
    return (
        <Layout title="Providing icons" path="/configuration/providing-icons">
            <k-frame flex="column" gap="panel" padding="card">
                <k-section variant="title" label="Providing icons">
                    <p>
                        <k-code>k-icon</k-code> looks an icon up by name: first among the icons registered in script,
                        then among the built-in and Lucide icons, and last in the icon base.
                    </p>
                </k-section>

                <k-section label="1. Built in" link indent:desktop flex="column" gap="card">
                    <p>
                        A few icons, such as <k-code>check</k-code>, <k-code>copy</k-code>, <k-code>menu</k-code> and{" "}
                        <k-code>x</k-code>, work with nothing set up.
                    </p>
                </k-section>
                <k-section label="2. Lucide icons, bundled" link indent:desktop flex="column" gap="card">
                    <p>
                        Register icons from <k-code>lucide-static</k-code> by their exported names, and they go into
                        your bundle. The icon <k-code>star</k-code> maps to <k-code>Star</k-code>.
                    </p>
                    <k-code-block
                        language="javascript"
                        controls="copy"
                        code={`import { registerLucideIcons } from "kallisto/icon";
import { Star } from "lucide-static";

registerLucideIcons({ Star });`}
                    />
                </k-section>
                <k-section label="3. Any SVG, in script" link indent:desktop flex="column" gap="card">
                    <p>
                        Register an SVG under any name. It takes precedence over a built-in or Lucide icon of the same
                        name.
                    </p>
                    <k-code-block
                        language="javascript"
                        controls="copy"
                        code={`import { defineIcons } from "kallisto/icon";

defineIcons({ logo: "<svg viewBox='0 0 24 24'>…</svg>" });`}
                    />
                </k-section>
                <k-section label="4. An icon base, from a tag" link indent:desktop flex="column" gap="card">
                    <p>
                        An icon that isn't registered is fetched as <k-code safe>{"<name>.svg"}</k-code> from the icon
                        base, which must be a trusted location. Set the base with a tag. This one loads any Lucide icon
                        from a CDN.
                    </p>
                    <k-code-block
                        language="html"
                        controls="copy"
                        code={`<meta name="k-icon-base" content="https://unpkg.com/lucide-static@1.70.0/icons/">`}
                    />
                </k-section>
                <k-section label="5. An icon base, from script" link indent:desktop flex="column" gap="card">
                    <p>Set the icon base in script instead. It takes precedence over the tag.</p>
                    <k-code-block
                        language="javascript"
                        controls="copy"
                        code={`import { configureIcons } from "kallisto/icon";

configureIcons({ base: "https://example.com/icons/" });`}
                    />
                </k-section>
            </k-frame>
        </Layout>
    );
}
