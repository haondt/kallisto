import type { Children } from "@kitajs/html";
import { url } from "../../config.ts";

type PassiveBehavior = {
    /** What sets the behavior off, when the behavior's row needs it said. */
    input?: Children;
    /** What the component does on its own. */
    active: Children;
    /** What it does in place of that when passive. */
    passive: Children;
};

/**
 * The "Passive behavior" section of a component page: a table of what the component does on its own and what it does in
 * place of that when passive, with a column for what sets each off when any behavior gives one. With no behaviors, it
 * says so in place of the table.
 */
export function PassiveSection({ behaviors }: { behaviors: PassiveBehavior[] }) {
    const hasInputs = behaviors.some((behavior) => behavior.input !== undefined);
    if (behaviors.length === 0) {
        return (
            <k-section label="Passive behavior" link indent:desktop>
                <k-skeleton-card>
                    <p>
                        <k-code>[data-k-passive]</k-code> has no effect on this component
                    </p>
                </k-skeleton-card>
            </k-section>
        );
    }
    return (
        <k-section label="Passive behavior" link indent:desktop flex="column" gap="card">
            <p>
                <k-code>[data-k-passive]</k-code> turns off the behavior in the Active column. See{" "}
                <a hx-boost="true" href={url("concepts/passive-components")}>
                    Passive components
                </a>
                .
            </p>
            <k-table maxwidth="full">
                <k-thead>
                    <k-tr>
                        {hasInputs && <k-th grow>Input</k-th>}
                        <k-th grow>Active</k-th>
                        <k-th grow>Passive</k-th>
                    </k-tr>
                </k-thead>
                <k-tbody>
                    {behaviors.map((behavior) => (
                        <k-tr>
                            {hasInputs && <k-td>{behavior.input}</k-td>}
                            <k-td>{behavior.active}</k-td>
                            <k-td>{behavior.passive}</k-td>
                        </k-tr>
                    ))}
                </k-tbody>
            </k-table>
        </k-section>
    );
}
