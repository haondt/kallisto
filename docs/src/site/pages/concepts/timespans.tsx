import { url } from "../../../config.ts";
import { Layout } from "../../layout.tsx";

const UNITS = [
    { unit: "ms", meaning: "Milliseconds" },
    { unit: "s", meaning: "Seconds (1000 ms)" },
    { unit: "m", meaning: "Minutes (60 s)" },
    { unit: "h", meaning: "Hours (60 m)" },
    { unit: "d", meaning: "Days (24 h)" },
    { unit: "w", meaning: "Weeks (7 d)" },
    { unit: "y", meaning: "Years (365 d)" },
];

const EXAMPLES = [
    { value: "250", meaning: "250 milliseconds" },
    { value: "250ms", meaning: "250 milliseconds" },
    { value: "0.25s", meaning: "250 milliseconds" },
    { value: "1m 30s", meaning: "90 seconds" },
    { value: "1h30m", meaning: "90 minutes" },
    { value: "2d12h", meaning: "60 hours" },
];

export default function Timespans() {
    return (
        <Layout title="Timespans" path="/concepts/timespans">
            <k-section variant="title" label="Timespans">
                <p>How Kallisto parses timespan strings.</p>
            </k-section>

            <k-lite-frame flex="column" gap="card">
                <p>
                    There are many places timespans are accepted as configuration values, such as attributes and{" "}
                    <a hx-boost="true" href={url("configuration/options")}>
                        configuration options
                    </a>
                    . They all use the same format: a series of whole or decimal numbers and units, optionally delimited
                    by whitespace.
                </p>
                <k-code-block
                    language="html"
                    code={`<meta name="kallisto-config" data-k-progressive="minblocklimit=16ms">`}
                />
                <k-table maxwidth="m">
                    <k-thead>
                        <k-tr>
                            <k-th wrap="nowrap">Unit</k-th>
                            <k-th grow>Meaning</k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        {UNITS.map(({ unit, meaning }) => (
                            <k-tr>
                                <k-td>
                                    <k-code>{unit}</k-code>
                                </k-td>
                                <k-td>{meaning}</k-td>
                            </k-tr>
                        ))}
                    </k-tbody>
                </k-table>
                <k-table maxwidth="m">
                    <k-thead>
                        <k-tr>
                            <k-th wrap="nowrap">Examples</k-th>
                            <k-th grow></k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        {EXAMPLES.map(({ value, meaning }) => (
                            <k-tr>
                                <k-td>
                                    <k-code>{value}</k-code>
                                </k-td>
                                <k-td>{meaning}</k-td>
                            </k-tr>
                        ))}
                    </k-tbody>
                </k-table>
                <p>
                    A single, unitless number is interpreted as <k-code>ms</k-code>. Negative numbers are invalid unless
                    otherwise noted.
                </p>
            </k-lite-frame>
        </Layout>
    );
}
