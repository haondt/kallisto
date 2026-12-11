import { url } from "../../../config.ts";
import { Layout } from "../../layout.tsx";

export default function ProvidingIcons() {
    return (
        <Layout title="Providing icons" path="/configuration/providing-icons">
            <k-section variant="title" label="Providing icons">
                <p>
                    Icons are looked up by name. Kallisto is primarily designed to use{" "}
                    <a href="https://lucide.dev/">Lucide</a> icons, but can be configured to use any source that can
                    provide raw SVGs. Listed below are the different ways to supply icons, in order of highest to lowest
                    priority.
                </p>
            </k-section>

            <k-section label="1. SVGs registered from script" link indent:desktop flex="column" gap="card">
                <p>
                    Register an SVG by name, using the <k-code>defineIcons</k-code> helper.
                </p>
                <k-code-block
                    language="javascript"
                    controls="copy"
                    code={`
                        import { defineIcons } from "kallisto/icon";

                        defineIcons({ logo: "<svg viewBox='0 0 24 24'>…</svg>" });
                    `}
                />
            </k-section>

            <k-section label="2. Built in" link indent:desktop flex="column" gap="card">
                <p>
                    A few icons, such as <k-code>check</k-code>, <k-code>copy</k-code>, <k-code>menu</k-code> and{" "}
                    <k-code>x</k-code>, work with nothing set up. This is a side-effect of being used by Kallisto's own
                    components, and you should generally not rely on this method.
                </p>
            </k-section>

            <k-section label="3. Bundling Lucide icons" link indent:desktop flex="column" gap="card">
                <p>
                    Install <a href="https://www.npmjs.com/package/lucide-static">lucide-static</a> and use the{" "}
                    <k-code>registerLucideIcons</k-code> helper to grab specific icons from Lucide, in a tree-shakeable
                    manner.
                </p>
                <k-code-block
                    language="javascript"
                    controls="copy"
                    code={`
                        import { registerLucideIcons } from "kallisto/icon";
                        import { Star } from "lucide-static";

                        registerLucideIcons({ Star }); // referenced as <k-icon name="star"></k-icon>
                    `}
                />
                <p>
                    The Lucide import will be the "component name", and the lookup key will be the "icon name", as
                    defined by Lucide. In most cases the former is a pascal-cased name and the latter is the kebab-cased
                    equivalent, though you can check on <a href="https://lucide.dev/icons/">Lucide's icon browser</a> to
                    be sure.
                </p>
            </k-section>
            <k-section label="4. Icon base" link indent:desktop flex="column" gap="card">
                <p>
                    As described in the{" "}
                    <a hx-boost="true" href={url("configuration/options")}>
                        configuration options
                    </a>
                    , the <k-code>Icon</k-code> group can be configured with a <k-code>base</k-code> option. This
                    specifies a URL base to which icon names will be appended to, to resolve the SVGs for the icon body.
                    The net effect is allowing you to dynamically pull icons from a CDN.
                </p>
                <k-code-block
                    language="html"
                    controls="copy"
                    code={`<meta name="kallisto-config" data-k-icon="base:https://cdn.haondt.dev/npm/lucide-static/latest/icons/">`}
                />
            </k-section>
        </Layout>
    );
}
