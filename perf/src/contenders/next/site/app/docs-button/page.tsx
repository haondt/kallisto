import type { ReactNode } from "react";
import {
    ATTRIBUTE_ROWS,
    BUTTON_COLORS,
    BUTTON_VARIANTS,
    CODE_SAMPLES,
    EVENT_ROWS,
    MATRIX_DESCRIPTIONS,
    MATRIX_STATES,
    PAGE_DESCRIPTION,
    PAGE_TITLE,
    PART_ROWS,
    PASSIVE_ROWS,
    SIDEBAR_GROUPS,
    SLOT_ROWS,
    VARIABLE_ROWS,
} from "../../../../../scenarios/docs-button";
import "../../../../shared/docs-button.css";
import { ReadyHook } from "../ready-hook";

const MATRIX_LABELS = { default: "Looks and colors", disabled: "Disabled state", loading: "Loading state" } as const;

function ApiTable({ headers, children }: { headers: ReactNode[]; children: ReactNode }) {
    return (
        <div className="table-scroll">
            <table>
                <thead>
                    <tr>
                        {headers.map((header, index) => (
                            <th key={index}>{header}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>{children}</tbody>
            </table>
        </div>
    );
}

function CodeBlock({ sample }: { sample: string }) {
    return (
        <pre>
            <code>{sample}</code>
        </pre>
    );
}

export default function DocsButtonPage() {
    return (
        <>
            <header className="site-header">
                <a href="#">Kallisto</a>
                <a href="#">Docs</a>
                <a href="#">Components</a>
            </header>
            <div className="layout">
                <nav className="sidebar">
                    {SIDEBAR_GROUPS.map((group) => (
                        <section key={group.label}>
                            <h3>{group.label}</h3>
                            <ul>
                                {group.items.map((item) => (
                                    <li key={item}>
                                        <a href="#">{item}</a>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </nav>
                <main className="content">
                    <h1>{PAGE_TITLE}</h1>
                    <p>{PAGE_DESCRIPTION}</p>
                    <div className="cluster">
                        <button className="button" type="button" data-color="primary">
                            Save
                        </button>
                        <button className="button" type="button" data-variant="border">
                            Cancel
                        </button>
                    </div>
                    <CodeBlock sample={CODE_SAMPLES[0] as string} />
                    <section id="import">
                        <h2>Import</h2>
                        <CodeBlock sample={CODE_SAMPLES[1] as string} />
                    </section>
                    <section id="attributes">
                        <h2>Attributes</h2>
                        <ApiTable headers={["Name", "Values", "Default", "Description"]}>
                            {ATTRIBUTE_ROWS.map((row) => (
                                <tr key={row.name}>
                                    <td>
                                        <code>{row.name}</code>
                                    </td>
                                    <td>
                                        {(row.values ? row.values.split(", ") : []).map((value) => (
                                            <code key={value}>{value} </code>
                                        ))}
                                    </td>
                                    <td>{row.defaultValue ? <code>{row.defaultValue}</code> : null}</td>
                                    <td>{row.description}</td>
                                </tr>
                            ))}
                        </ApiTable>
                    </section>
                    <section id="slots">
                        <h2>Slots</h2>
                        <ApiTable headers={["Name", "Description"]}>
                            {SLOT_ROWS.map((row) => (
                                <tr key={row.name}>
                                    <td>
                                        <code>{row.name}</code>
                                    </td>
                                    <td>{row.description}</td>
                                </tr>
                            ))}
                        </ApiTable>
                    </section>
                    <section id="parts">
                        <h2>Parts</h2>
                        <ApiTable headers={["Name", "Description"]}>
                            {PART_ROWS.map((row) => (
                                <tr key={row.name}>
                                    <td>
                                        <code>{row.name}</code>
                                    </td>
                                    <td>{row.description}</td>
                                </tr>
                            ))}
                        </ApiTable>
                    </section>
                    <section id="usage">
                        <h2>Usage</h2>
                        {MATRIX_STATES.map((state, stateIndex) => (
                            <section id={state} key={state}>
                                <h3>{MATRIX_LABELS[state]}</h3>
                                <p>{MATRIX_DESCRIPTIONS[state]}</p>
                                <ApiTable headers={["", ...BUTTON_COLORS.map((color) => <code key={color}>{color}</code>)]}>
                                    {BUTTON_VARIANTS.map((variant) => (
                                        <tr key={variant}>
                                            <td>
                                                <code>{variant}</code>
                                            </td>
                                            {BUTTON_COLORS.map((color) => (
                                                <td key={color}>
                                                    <button
                                                        className="button"
                                                        type="button"
                                                        data-perf-item
                                                        data-variant={variant}
                                                        data-color={color}
                                                        disabled={state === "disabled"}
                                                        data-loading={state === "loading" ? "" : undefined}
                                                        aria-busy={state === "loading" ? "true" : undefined}
                                                    >
                                                        Button
                                                    </button>
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </ApiTable>
                                <CodeBlock sample={CODE_SAMPLES[2 + stateIndex] as string} />
                            </section>
                        ))}
                        <section id="form">
                            <h3>Type and form</h3>
                            <p>
                                <code>submit</code> and <code>reset</code> act on the enclosing form.
                            </p>
                            <form id="demo" className="cluster">
                                <button className="button" type="submit" data-color="primary">
                                    Send
                                </button>
                                <button className="button" type="reset">
                                    Clear
                                </button>
                            </form>
                            <CodeBlock sample={CODE_SAMPLES[5] as string} />
                        </section>
                    </section>
                    <section id="events">
                        <h2>Events</h2>
                        <ApiTable headers={["Name", "Detail", "Cancel effect", "Description"]}>
                            {EVENT_ROWS.map((row) => (
                                <tr key={row.name}>
                                    <td>
                                        <code>{row.name}</code>
                                    </td>
                                    <td>
                                        <code>{row.detail}</code>
                                    </td>
                                    <td>{row.cancelEffect}</td>
                                    <td>{row.description}</td>
                                </tr>
                            ))}
                        </ApiTable>
                        <CodeBlock sample={CODE_SAMPLES[6] as string} />
                    </section>
                    <section id="passive">
                        <h2>Passive behavior</h2>
                        <ApiTable headers={["Behavior", "Active", "Passive"]}>
                            {PASSIVE_ROWS.map((row) => (
                                <tr key={row.behavior}>
                                    <td>{row.behavior}</td>
                                    <td>{row.active}</td>
                                    <td>{row.passive}</td>
                                </tr>
                            ))}
                        </ApiTable>
                        <CodeBlock sample={CODE_SAMPLES[7] as string} />
                    </section>
                    <section id="variables">
                        <h2>Variables</h2>
                        <ApiTable headers={["Name", "Default", "Description"]}>
                            {VARIABLE_ROWS.map((row) => (
                                <tr key={row.name}>
                                    <td>
                                        <code>{row.name}</code>
                                    </td>
                                    <td>
                                        <code>{row.defaultValue}</code>
                                    </td>
                                    <td>{row.description}</td>
                                </tr>
                            ))}
                        </ApiTable>
                        <CodeBlock sample={CODE_SAMPLES[8] as string} />
                    </section>
                    <hr />
                </main>
            </div>
            <ReadyHook />
        </>
    );
}
