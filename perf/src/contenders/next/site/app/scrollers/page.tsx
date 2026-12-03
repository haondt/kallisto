import { createScrollers, type ScrollerList } from "../../../../../scenarios/scrollers";
import "../../../../shared/scrollers.css";
import { ReadyHook } from "../ready-hook";

function List({ list }: { list: ScrollerList }) {
    return (
        <div className="scroller" data-perf-item>
            {list.rows.map((row) => (
                <div className="row" key={row.label}>
                    <div className="row-main">
                        <span>{row.label}</span>
                        <button className="button" type="button">
                            {row.buttonLabel}
                        </button>
                    </div>
                    {row.nested ? <List list={row.nested} /> : null}
                </div>
            ))}
        </div>
    );
}

export default function ScrollersPage() {
    return (
        <main className="units">
            {createScrollers().map((scroller, index) => {
                if (scroller.kind === "list") return <List key={index} list={scroller} />;
                if (scroller.kind === "code") {
                    return (
                        <pre className="scroller scroller-x" data-perf-item key={index}>
                            <code>{scroller.code}</code>
                        </pre>
                    );
                }
                return (
                    <div className="scroller scroller-x" data-perf-item key={index}>
                        <table>
                            <thead>
                                <tr>
                                    {scroller.headers.map((header) => (
                                        <th key={header}>{header}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {scroller.rows.map((row, rowIndex) => (
                                    <tr key={rowIndex}>
                                        {row.map((cell) => (
                                            <td key={cell}>{cell}</td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
            })}
            <ReadyHook />
        </main>
    );
}
