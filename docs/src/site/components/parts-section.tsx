import type { Children } from "@kitajs/html";

type PartDescriptor = {
    name: string;
    description: Children;
};

/**
 * The "Parts" section of a component page: a table of each `::part()` the component exposes for styling and what it is.
 * With no parts, it says so in place of the table.
 */
export function PartsSection({ parts }: { parts: PartDescriptor[] }) {
    if (parts.length === 0) {
        return (
            <k-section label="Parts" link indent:desktop>
                <k-skeleton-card>
                    <p>This component does not have any parts</p>
                </k-skeleton-card>
            </k-section>
        );
    }
    return (
        <k-section label="Parts" link indent:desktop>
            <k-table maxwidth="full">
                <k-thead>
                    <k-tr>
                        <k-th></k-th>
                        <k-th grow style="min-width: 16rem;">
                            Description
                        </k-th>
                    </k-tr>
                </k-thead>
                <k-tbody>
                    {parts.map((part) => (
                        <k-tr>
                            <k-td>
                                <k-code>{part.name}</k-code>
                            </k-td>
                            <k-td>{part.description}</k-td>
                        </k-tr>
                    ))}
                </k-tbody>
            </k-table>
        </k-section>
    );
}
