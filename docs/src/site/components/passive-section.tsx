import type { Children } from "@kitajs/html";
import { url } from "../../config.ts";

type PassiveBehavior = {
    /** What the component does on its own. */
    active: Children;
    /** What it does in place of that when passive. */
    passive: Children;
};

/**
 * The "Passive behavior" section of a component page: a table of what the component does on its own and what it does in
 * place of that when passive. With no behaviors, it says so in place of the table.
 */
export function PassiveSection({ behaviors }: { behaviors: PassiveBehavior[] }) {
    if (behaviors.length === 0) {
        return (
            <k-section label="Passive behavior" indent:desktop>
                <k-frame template="card" border="none" flex="row" justify="center" class="bg-background-strong">
                    <p class="fg-text-weak">
                        <k-code>[passive]</k-code> has no effect on this component
                    </p>
                </k-frame>
            </k-section>
        );
    }
    return (
        <k-section label="Passive behavior" indent:desktop flex="column" gap="card">
            <p>
                <k-code>[passive]</k-code> turns off the behavior in the Active column. See{" "}
                <a href={url("concepts/passive-components")}>Passive components</a>.
            </p>
            <k-table maxwidth="full">
                <k-thead>
                    <k-tr>
                        <k-th grow>Active</k-th>
                        <k-th grow>Passive</k-th>
                    </k-tr>
                </k-thead>
                <k-tbody>
                    {behaviors.map((behavior) => (
                        <k-tr>
                            <k-td>{behavior.active}</k-td>
                            <k-td>{behavior.passive}</k-td>
                        </k-tr>
                    ))}
                </k-tbody>
            </k-table>
        </k-section>
    );
}
