import type { Children } from "@kitajs/html";

type EventDescriptor = {
    name: string;
    detail?: { name: string; description: Children }[];
    /** What cancelling the event does. Left out when the event can't be cancelled. */
    cancelEffect?: Children;
    description: Children;
};

const SOURCE_FIELD = { name: "source", description: "The element that dispatched the event" };

/**
 * The "Events" section of a component page: a table of each event, the fields of its detail (every `k:` event has a `source`), what cancelling it does and when it fires. With no events, it says so in place of the table.
 */
export function EventsSection({ events }: { events: EventDescriptor[] }) {
    if (events.length === 0) {
        return (
            <k-section label="Events" link indent:desktop>
                <k-skeleton-card>
                    <p>This component does not make use of any events</p>
                </k-skeleton-card>
            </k-section>
        );
    }
    return (
        <k-section label="Events" link indent:desktop>
            <k-table maxwidth="full">
                <k-thead>
                    <k-tr>
                        <k-th></k-th>
                        <k-th colspan={2}>Detail</k-th>
                        <k-th>Cancel effect</k-th>
                        <k-th grow style="min-width: 16rem;">
                            Description
                        </k-th>
                    </k-tr>
                </k-thead>
                <k-tbody>
                    {events.flatMap((event) => {
                        const fields = [
                            ...(event.detail ?? []),
                            ...(event.name.startsWith("k:") ? [SOURCE_FIELD] : []),
                        ];
                        // An event with no fields still gets its one row.
                        const rowCount = Math.max(fields.length, 1);
                        return Array.from({ length: rowCount }, (_, index) => {
                            const field = fields[index];
                            return (
                                <k-tr>
                                    {index === 0 && (
                                        <k-td rowspan={rowCount}>
                                            <k-code>{event.name}</k-code>
                                        </k-td>
                                    )}
                                    <k-td>{field && <k-code>{field.name}</k-code>}</k-td>
                                    <k-td grow style="min-width: 12rem;">
                                        {field?.description}
                                    </k-td>
                                    {index === 0 && <k-td rowspan={rowCount}>{event.cancelEffect}</k-td>}
                                    {index === 0 && <k-td rowspan={rowCount}>{event.description}</k-td>}
                                </k-tr>
                            );
                        });
                    })}
                </k-tbody>
            </k-table>
        </k-section>
    );
}
