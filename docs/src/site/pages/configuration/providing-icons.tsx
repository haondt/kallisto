import { kallistoPackage, url } from "../../../config.ts";
import { Layout } from "../../layout.tsx";

export default function ProvidingIcons() {
    return (
        <Layout title="Providing icons" path="/configuration/providing-icons">
            <k-section variant="title" label="Providing icons">
                <p>
                    Icons are looked up by name. Kallisto is primarily designed with{" "}
                    <a href="https://lucide.dev/">Lucide</a> icons in mind, but can be configured to use any source that
                    can provide raw SVGs.
                </p>
            </k-section>

            <k-section label="Sources" link indent:desktop flex="column" gap="card">
                <p>Below are the different ways to supply icons, in order of highest to lowest priority.</p>
                <k-section label="1. SVGs registered from script" link flex="column" gap="card">
                    <p>
                        Register an SVG by name, using the <k-code>defineIcons</k-code> helper.
                    </p>
                    <k-code-block
                        language="javascript"
                        controls="copy"
                        code={`
                            import { defineIcons } from "${kallistoPackage}/icon";

                            defineIcons({ logo: "<svg viewBox='0 0 24 24'>…</svg>" });
                        `}
                    />
                </k-section>

                <k-section label="2. Built in" link flex="column" gap="card">
                    <p>
                        A few icons, such as <k-code>check</k-code>, <k-code>copy</k-code>, <k-code>menu</k-code> and{" "}
                        <k-code>x</k-code>, work with nothing set up. This is a side-effect of being used by Kallisto's
                        own components, and you should generally not rely on this method.
                    </p>
                </k-section>

                <k-section label="3. Icon bases" link flex="column" gap="card">
                    <p>
                        As described in the{" "}
                        <a hx-boost="true" href={url("configuration/options")}>
                            configuration options
                        </a>
                        , the <k-code>Icon</k-code> group can be configured with the <k-code>base</k-code> and{" "}
                        <k-code>namedBases</k-code> options. These specify a URL base to resolve icons from, by name.
                        The net effect is allowing you to dynamically pull icons from a CDN.
                        <ul class="list">
                            <li>
                                With <k-code>base</k-code>, a{" "}
                                <k-code safe>{'<k-icon name="some-icon"></k-icon>'}</k-code> will be resolved from{" "}
                                <k-code>{"{base}some-icon.svg"}</k-code>.
                            </li>
                            <li>
                                With <k-code>namedbases:provider</k-code>, a{" "}
                                <k-code safe>{'<k-icon name="provider:some-icon"></k-icon>'}</k-code> will be resolved
                                from <k-code>{"{namedBase[provider]}some-icon.svg"}</k-code>.
                            </li>
                        </ul>
                    </p>
                    <p>Both can be configured in markup or in script.</p>
                    <k-tabbed-layout>
                        <k-tab name="markup">Markup</k-tab>
                        <k-tab name="script">Script</k-tab>

                        <k-code-block
                            slot="markup"
                            language="html"
                            controls="copy"
                            code={`
                                <meta name="kallisto-config" data-k-icon="
                                    base=https://cdn.haondt.dev/npm/lucide-static/latest/icons/
                                    namedbases:simple=https://cdn.haondt.dev/npm/simple-icons/latest/icons/
                                    namedbases:tabler=https://cdn.haondt.dev/npm/@tabler/icons/latest/icons/outline/
                                ">
                            `}
                        />
                        <k-code-block
                            slot="script"
                            language="javascript"
                            controls="copy"
                            code={`
                                import { configure } from "${kallistoPackage}/config";

                                configure({
                                    icon: {
                                        base: "https://cdn.haondt.dev/npm/lucide-static/latest/icons/",
                                        namedBases: {
                                            simple: "https://cdn.haondt.dev/npm/simple-icons/latest/icons/",
                                            tabler: "https://cdn.haondt.dev/npm/@tabler/icons/latest/icons/outline/",
                                        },
                                    },
                                });
                            `}
                        />
                    </k-tabbed-layout>
                    <k-code-block
                        language="html"
                        controls="copy"
                        code={`
                            <k-icon name="inbox"></k-icon>
                            <k-icon name="simple:github"></k-icon>
                            <k-icon name="tabler:key"></k-icon>
                        `}
                    />
                </k-section>
            </k-section>

            <k-section label="Known providers" link indent:desktop flex="column" gap="card">
                <k-section label="Lucide" link flex="column" gap="card">
                    <p>
                        Using the <a href="https://www.npmjs.com/package/lucide-static">lucide-static</a> package.
                    </p>
                    <k-tabbed-layout>
                        <k-tab name="cdn" active>
                            CDN
                        </k-tab>
                        <k-tab name="bundler">Bundler</k-tab>
                        <k-frame slot="cdn" flex="column" gap="card">
                            <k-code-block
                                language="html"
                                controls="copy"
                                code={`
                                    <meta name="kallisto-config" data-k-icon="base=https://cdn.haondt.dev/npm/lucide-static/latest/icons/">
                                `}
                            />
                        </k-frame>
                        <k-frame slot="bundler" flex="column" gap="card">
                            <p>
                                Use the <k-code>registerLucideIcons</k-code> helper to register just the icons you use,
                                in a tree-shakeable manner. These have the same priority as the built-in icons.
                            </p>
                            <k-code-block
                                language="javascript"
                                controls="copy"
                                code={`
                                    import { registerLucideIcons } from "${kallistoPackage}/icon";
                                    import { Star } from "lucide-static";

                                    registerLucideIcons({ Star }); // referenced as <k-icon name="star"></k-icon>
                                `}
                            />
                            <p>
                                The Lucide import is the "component name", and the lookup key is the "icon name", as
                                defined by Lucide. In most cases the former is pascal-cased and the latter kebab-cased,
                                though you can check <a href="https://lucide.dev/icons/">Lucide's icon browser</a> to be
                                sure.
                            </p>
                        </k-frame>
                    </k-tabbed-layout>
                </k-section>
                <k-section label="Simple Icons" link flex="column" gap="card">
                    <p>
                        Using the <a href="https://www.npmjs.com/package/simple-icons">simple-icons</a> package.
                    </p>
                    <k-tabbed-layout>
                        <k-tab name="cdn" active>
                            CDN
                        </k-tab>
                        <k-tab name="bundler">Bundler</k-tab>
                        <k-frame slot="cdn" flex="column" gap="card">
                            <k-code-block
                                language="html"
                                controls="copy"
                                code={`
                                    <meta name="kallisto-config" data-k-icon="base=https://cdn.jsdelivr.net/npm/simple-icons@16.41.0/icons/">
                                `}
                            />
                        </k-frame>
                        <k-frame slot="bundler" flex="column" gap="card">
                            <p>
                                Use the <k-code>defineIcons</k-code> helper. Each Simple Icons export has its SVG in{" "}
                                <k-code>svg</k-code>, and its <k-code>slug</k-code> makes a valid name.
                            </p>
                            <k-code-block
                                language="javascript"
                                controls="copy"
                                code={`
                                    import { defineIcons } from "${kallistoPackage}/icon";
                                    import { siGithub } from "simple-icons";

                                    defineIcons({ [siGithub.slug]: siGithub.svg });
                                `}
                            />
                        </k-frame>
                    </k-tabbed-layout>
                </k-section>
            </k-section>
        </Layout>
    );
}
