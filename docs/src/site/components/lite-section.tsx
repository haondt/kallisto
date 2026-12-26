import type { Children } from "@kitajs/html";
import { COMPONENT_SPECS } from "kallisto/spec";
import { kallistoPackage, url } from "../../config.ts";
import { ComponentTag } from "./component-tag.tsx";

export const LITE_SECTION_ID = "lite-component";

/**
 * The "Lite component" section of a component page: what the CSS-only version supports and how it differs from the
 * component.
 */
export function LiteSection({
    component,
    attributes,
    differences,
}: {
    component: string;
    /** The attributes the lite component supports, without brackets. Taken from its spec when left out. */
    attributes?: string[];
    differences: Children[];
}) {
    const supportedAttributes = attributes ?? Object.keys(COMPONENT_SPECS[`lite-${component}`]!.attributes);
    return (
        <k-section id={LITE_SECTION_ID} label="Lite component" link indent:desktop flex="column" gap="card">
            <p>
                <ComponentTag component={`lite-${component}`} /> is the CSS-only version of{" "}
                <ComponentTag component={component} />. See{" "}
                <a hx-boost="true" href={url("concepts/lite-components")}>
                    Lite components
                </a>
                .
            </p>
            <k-code-block
                language="javascript"
                controls="copy"
                code={`import "${kallistoPackage}/kallisto.lite-${component}.css";`}
            />
            <p>
                Supported attributes:{" "}
                {supportedAttributes.map((attribute, i) => (
                    <>
                        {i > 0 && ", "}
                        <k-code>[{attribute}]</k-code>
                    </>
                ))}
                .
            </p>
            {differences.length > 0 && (
                <ul>
                    {differences.map((difference) => (
                        <li>{difference}</li>
                    ))}
                </ul>
            )}
        </k-section>
    );
}
