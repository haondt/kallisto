import type { Children } from "@kitajs/html";

type EventDescriptor = {
    name: string;
    detail?: { name: string; description: Children }[];
    /** What cancelling the event does. Left out when the event can't be cancelled. */
    cancelEffect?: Children;
    description: Children;
};

/**
 * The "Events" section of a component page: a table of each event, the fields of its detail, what cancelling it does and
 * when it fires. With no events, it says so in place of the table.
 */
export function EventsSection({ events }: { events: EventDescriptor[] }) {
    if (events.length === 0) {
        return (
            <k-section label="Events" indent:desktop>
                <k-frame template="card" border="none" flex="row" justify="center" class="bg-background-strong">
                    <p class="fg-text-weak">This component does not emit any events</p>
                </k-frame>
            </k-section>
        );
    }
    return (
        <k-section label="Events" indent:desktop>
            <k-table maxwidth="full">
                <k-thead>
                    <k-tr>
                        <k-th></k-th>
                        <k-th grow style="min-width: 16rem;">
                            Detail
                        </k-th>
                        <k-th>Cancel effect</k-th>
                        <k-th grow style="min-width: 16rem;">
                            Description
                        </k-th>
                    </k-tr>
                </k-thead>
                <k-tbody>
                    {events.map((event) => (
                        <k-tr>
                            <k-td>
                                <k-code>{event.name}</k-code>
                            </k-td>
                            <k-td>
                                {event.detail && (
                                    <ul>
                                        {event.detail.map((field) => (
                                            <li>
                                                <k-code>{field.name}</k-code>: {field.description}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </k-td>
                            <k-td>{event.cancelEffect}</k-td>
                            <k-td>{event.description}</k-td>
                        </k-tr>
                    ))}
                </k-tbody>
            </k-table>
        </k-section>
    );
}
