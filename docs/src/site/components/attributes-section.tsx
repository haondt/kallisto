import type { Children } from "@kitajs/html";

type AttributeDescriptor = {
    name: string;
    /** The component doesn't work without it. */
    required?: boolean;
    values?: string[];
    default?: string;
    /** A default that is a description rather than a value, so it isn't set in code. */
    defaultText?: string;
    description: Children;
};

/**
 * The "Attributes" section of a component page: a table of each attribute, whether it is required, its values, its default and what it does.
 * With no attributes, it says so in place of the table.
 */
export function AttributesSection({ attributes }: { attributes: AttributeDescriptor[] }) {
    if (attributes.length === 0) {
        return (
            <k-section label="Attributes" indent:desktop>
                <k-frame template="card" border="none" flex="row" justify="center" class="bg-background-strong">
                    <p class="fg-text-weak">This component does not have any attributes</p>
                </k-frame>
            </k-section>
        );
    }
    return (
        <k-section label="Attributes" indent:desktop>
            <k-table maxwidth="full">
                <k-thead>
                    <k-tr>
                        <k-th></k-th>
                        <k-th>Required</k-th>
                        <k-th>Values</k-th>
                        <k-th>Default</k-th>
                        <k-th grow style="min-width: 16rem;">
                            Description
                        </k-th>
                    </k-tr>
                </k-thead>
                <k-tbody>
                    {attributes.map((attribute) => (
                        <k-tr>
                            <k-td>
                                <k-code>[{attribute.name}]</k-code>
                            </k-td>
                            <k-td>{attribute.required && "Yes"}</k-td>
                            <k-td>
                                {attribute.values && (
                                    <k-frame flex="row-wrap" gap="line">
                                        {attribute.values.map((value) => (
                                            <k-code>{value}</k-code>
                                        ))}
                                    </k-frame>
                                )}
                            </k-td>
                            <k-td>
                                {attribute.default && <k-code>{attribute.default}</k-code>}
                                {attribute.defaultText}
                            </k-td>
                            <k-td>{attribute.description}</k-td>
                        </k-tr>
                    ))}
                </k-tbody>
            </k-table>
        </k-section>
    );
}
