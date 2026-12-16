import type { Children } from "@kitajs/html";

export const ANY_VALUE = Symbol("any value");
export const EMPTY_VALUE = Symbol("empty value");

type AttributeValue = string | typeof ANY_VALUE | typeof EMPTY_VALUE;

function AttributeValueCode({ value }: { value: AttributeValue }) {
    if (value === ANY_VALUE)
        return (
            <k-code class="fg-secret" safe>
                {"*"}
            </k-code>
        );
    if (value === EMPTY_VALUE)
        return (
            <k-code class="fg-secret" safe>
                {"<empty>"}
            </k-code>
        );
    return <k-code>{value}</k-code>;
}

type AttributeDescriptor = {
    name: string;
    /** The component doesn't work without it. */
    required?: boolean;
    values?: AttributeValue[];
    default?: AttributeValue;
    /** A default that is a description rather than a value, so it isn't set in code. */
    defaultText?: string;
    description: Children;
};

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
            </k-td>
            <k-td>
                {attribute.default !== undefined && <AttributeValueCode value={attribute.default} />}
                {attribute.defaultText}
            </k-td>
            <k-td>{attribute.required && "Yes"}</k-td>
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
                    <k-th>Default</k-th>
                    <k-th>Required</k-th>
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
                    <k-th>Default</k-th>
                    <k-th>Required</k-th>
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
 * The "Attributes" section of a component page: a table of each attribute: what it does, its values and default, and whether it is required.
 * With no attributes, it says so in place of the table.
 */
export function AttributesSection({ attributes }: { attributes: AttributeDescriptor[] }) {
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
