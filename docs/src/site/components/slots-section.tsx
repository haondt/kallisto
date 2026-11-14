import type { Children } from "@kitajs/html";

type SlotDescriptor = {
    /** Left out for the default slot. */
    name?: string;
    description: Children;
};

/**
 * The "Slots" section of a component page: a table of each slot and what goes in it. With no slots, it says so in place of
 * the table.
 */
export function SlotsSection({ slots }: { slots: SlotDescriptor[] }) {
    if (slots.length === 0) {
        return (
            <k-section label="Slots" link indent:desktop>
                <k-skeleton-card>
                    <p>This component does not have any slots</p>
                </k-skeleton-card>
            </k-section>
        );
    }
    return (
        <k-section label="Slots" link indent:desktop>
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
                    {slots.map((slot) => (
                        <k-tr>
                            <k-td>{slot.name ? <k-code>{slot.name}</k-code> : "default"}</k-td>
                            <k-td>{slot.description}</k-td>
                        </k-tr>
                    ))}
                </k-tbody>
            </k-table>
        </k-section>
    );
}
