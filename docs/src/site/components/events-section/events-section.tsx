import type { PropsWithChildren } from "@kitajs/html";
import { type EventEntry, resolveEvents } from "./resolve.ts";

const SOURCE_FIELD = { name: "source", description: "The element that dispatched the event" };

/**
 * The "Events" section of a component page: a table of each event, the fields of its detail (every `k:` event has a `source`), what cancelling it does and when it fires. With no events, it says so in place of the table.
 *
 * An entry is the class of a standard event, `{ event, ...options }` for one with changes, `{ family, ...options }` for
 * every event of a family with the same options, or an event written out in full. Entries for the same standard event
 * merge in the order given, and the rows are sorted by the parts of their names, last first. Children go after the table.
 */
export function EventsSection({ events: entries, children }: PropsWithChildren<{ events: EventEntry[] }>) {
    const events = resolveEvents(entries);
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
        <k-section
            label="Events"
            link
            indent:desktop
            flex={children ? "column" : undefined}
            gap={children ? "card" : undefined}
        >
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
            {children}
        </k-section>
    );
}
