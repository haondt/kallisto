import type { Children } from "@kitajs/html";
import { type AttributeSpec, COMPONENT_SPECS } from "kallisto/spec";
import { url } from "../../config.ts";
import { renderRichText } from "./render-rich-text.ts";

export const ANY_VALUE = Symbol("any value");
export const ELEMENT_ID = Symbol("element id");
export const EVENT_NAMES = Symbol("event names");
export const REGEX = Symbol("regex");
export const NUMBER = Symbol("number");
export const NON_NEGATIVE_INTEGER = Symbol("non-negative integer");
export const TIMESPAN = Symbol("timespan");
export const EXTENDED_SELECTOR = Symbol("extended selector");

export const TEMPLATE_DESCRIPTION = "A set of defaults for other attributes, which can be selectively overridden";

export const VARIANT_DESCRIPTION = "The visual style";

export function describeWrap(subject = "long content") {
    return `Whether ${subject} wraps onto new lines`;
}

type AttributeValue =
    | string
    | typeof ANY_VALUE
    | typeof ELEMENT_ID
    | typeof EVENT_NAMES
    | typeof REGEX
    | typeof NUMBER
    | typeof NON_NEGATIVE_INTEGER
    | typeof TIMESPAN
    | typeof EXTENDED_SELECTOR;

function AttributeValueCode({ value }: { value: AttributeValue }) {
    if (value === ANY_VALUE)
        return (
            <k-code class="fg-secret" safe>
                {"*"}
            </k-code>
        );
    if (value === ELEMENT_ID)
        return (
            <>
                An element <k-code>id</k-code>
            </>
        );
    if (value === EVENT_NAMES) return <>Whitespace-delimited list of event names</>;
    if (value === REGEX) return <>A regular expression</>;
    if (value === NUMBER) return <>A number</>;
    if (value === NON_NEGATIVE_INTEGER) return <>A non-negative integer</>;
    if (value === TIMESPAN)
        return (
            <a hx-boost="true" href={url("concepts/timespans")}>
                Timespan
            </a>
        );
    if (value === EXTENDED_SELECTOR)
        return (
            <a hx-boost="true" href={url("concepts/selecting-elements")}>
                Extended CSS selector
            </a>
        );
    return <k-code>{value}</k-code>;
}

function isEmptyIgnored(attribute: AttributeDescriptor) {
    return (
        attribute.values?.every((value) => typeof value === "string") &&
        attribute.empty === undefined &&
        attribute.emptyText === undefined
    );
}

type AttributeDescriptor = {
    name: string;
    values?: AttributeValue[];
    /** What the attribute accepts, for values that can't be listed. */
    valuesText?: Children;
    /** The value the attribute has when it is given with no value. */
    empty?: AttributeValue;
    /** What the attribute does when it is given with no value, for a behavior that isn't a value. */
    emptyText?: Children;
    /** The value the attribute has when it is omitted. */
    default?: AttributeValue;
    /** What the attribute does when it is omitted, for a behavior that isn't a value, so it isn't set in code. */
    defaultText?: Children;
    description: Children;
};

function describeSpecAttribute(name: string, spec: AttributeSpec): AttributeDescriptor {
    const description = renderRichText(spec.description);
    switch (spec.kind) {
        case "enumeration":
            return { name, description, values: [...spec.values], default: spec.omitted };
        case "boolean":
            return { name, description };
        case "text":
            return {
                name,
                description,
                values: [ANY_VALUE],
                defaultText: spec.omitted && renderRichText(spec.omitted),
            };
        case "eventNames":
            return { name, description, values: [EVENT_NAMES] };
        case "extendedSelector":
            return {
                name,
                description,
                values: [EXTENDED_SELECTOR],
                defaultText: spec.omitted && renderRichText(spec.omitted),
            };
        case "timespan":
            return { name, description, values: [TIMESPAN], defaultText: spec.omitted && renderRichText(spec.omitted) };
        case "nonNegativeInteger":
            return {
                name,
                description,
                values: [NON_NEGATIVE_INTEGER],
                defaultText: spec.omitted && renderRichText(spec.omitted),
            };
        case "custom":
            return {
                name,
                description,
                valuesText: renderRichText(spec.values),
                defaultText: spec.omitted && renderRichText(spec.omitted),
            };
    }
}

function describeComponentSpec(component: string): AttributeDescriptor[] {
    const spec = COMPONENT_SPECS[component];
    if (!spec) throw new Error(`no spec for ${component}`);
    return Object.entries(spec.attributes).map(([name, attribute]) => describeSpecAttribute(name, attribute));
}

function AttributeCells({ attribute }: { attribute: AttributeDescriptor }) {
    return (
        <>
            <k-td>
                <k-code>[{attribute.name}]</k-code>
            </k-td>
            <k-td>{attribute.description}</k-td>
            <k-td>
                {attribute.values && (
                    <k-frame flex="row-wrap" gap="line">
                        {attribute.values.map((value) => (
                            <AttributeValueCode value={value} />
                        ))}
                    </k-frame>
                )}
                {attribute.valuesText}
            </k-td>
            <k-td>
                {isEmptyIgnored(attribute) && <p class="fg-text-weak">ignored</p>}
                {attribute.empty !== undefined && <AttributeValueCode value={attribute.empty} />}
                {attribute.emptyText}
            </k-td>
            <k-td>
                {attribute.default !== undefined && <AttributeValueCode value={attribute.default} />}
                {attribute.defaultText}
            </k-td>
        </>
    );
}

/** The table of attributes, for a section of its own or for a part of the page that has attributes. */
export function AttributesTable({ attributes }: { attributes: AttributeDescriptor[] }) {
    return (
        <k-table maxwidth="full">
            <k-thead>
                <k-tr>
                    <k-th></k-th>
                    <k-th grow style="min-width: 16rem;">
                        Description
                    </k-th>
                    <k-th>Values</k-th>
                    <k-th>Empty</k-th>
                    <k-th>Omitted</k-th>
                </k-tr>
            </k-thead>
            <k-tbody>
                {attributes.map((attribute) => (
                    <k-tr>
                        <AttributeCells attribute={attribute} />
                    </k-tr>
                ))}
            </k-tbody>
        </k-table>
    );
}

type SubcomponentDescriptor = { tag: string; description: Children; attributes: AttributeDescriptor[] };

/** One table for elements that are part of a component: each element and its description span the rows of its attributes. */
export function SubcomponentsTable({ subcomponents }: { subcomponents: SubcomponentDescriptor[] }) {
    return (
        <k-table maxwidth="full">
            <k-thead>
                <k-tr>
                    <k-th>Element</k-th>
                    <k-th grow style="min-width: 12rem;">
                        Description
                    </k-th>
                    <k-th>Attribute</k-th>
                    <k-th grow style="min-width: 16rem;">
                        Description
                    </k-th>
                    <k-th>Values</k-th>
                    <k-th>Empty</k-th>
                    <k-th>Omitted</k-th>
                </k-tr>
            </k-thead>
            <k-tbody>
                {subcomponents.map(({ tag, description, attributes }) =>
                    attributes.length === 0 ? (
                        <k-tr>
                            <k-td>
                                <k-code safe>{`<${tag}>`}</k-code>
                            </k-td>
                            <k-td>{description}</k-td>
                            <k-td colspan="5"></k-td>
                        </k-tr>
                    ) : (
                        attributes.map((attribute, index) => (
                            <k-tr>
                                {index === 0 && (
                                    <>
                                        <k-td rowspan={attributes.length}>
                                            <k-code safe>{`<${tag}>`}</k-code>
                                        </k-td>
                                        <k-td rowspan={attributes.length}>{description}</k-td>
                                    </>
                                )}
                                <AttributeCells attribute={attribute} />
                            </k-tr>
                        ))
                    ),
                )}
            </k-tbody>
        </k-table>
    );
}

/**
 * The "Attributes" section of a component page: a table of each attribute: what it does, its values, what an empty or omitted attribute means.
 * With no attributes, it says so in place of the table.
 */
export function AttributesSection(props: { attributes: AttributeDescriptor[] } | { component: string }) {
    const attributes = "component" in props ? describeComponentSpec(props.component) : props.attributes;
    if (attributes.length === 0) {
        return (
            <k-section label="Attributes" link indent:desktop>
                <k-skeleton-card>
                    <p>This component does not have any attributes</p>
                </k-skeleton-card>
            </k-section>
        );
    }
    return (
        <k-section label="Attributes" link indent:desktop>
            <AttributesTable attributes={attributes} />
        </k-section>
    );
}
