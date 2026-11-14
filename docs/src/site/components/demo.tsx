import { contentsToString, type PropsWithChildren } from "@kitajs/html";

function dedent(source: string) {
    const lines = source.replace(/^\s*\n|\n\s*$/g, "").split("\n");
    const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)?.[0].length ?? 0));
    return lines.map((l) => l.slice(indent)).join("\n");
}

/**
 * Shows its markup live, with the source below in a collapsed section. Pass the markup as a template string, so the
 * source reads the way it was written. The preview is a wrapping row, or with `block` a column of full-width children.
 */
export function Demo({ block, children }: PropsWithChildren<{ block?: boolean }>) {
    const markup = String(contentsToString([children]));
    return (
        <k-content maxwidth="m">
            <k-frame border="card" radius="card" flex="column">
                <k-frame
                    flex={block ? "column" : "row-wrap"}
                    align={block ? undefined : "center"}
                    gap="line"
                    padding="card"
                >
                    {markup}
                </k-frame>
                <k-hr spacing="none" />
                <k-frame padding="card">
                    <k-section label="Code" collapsible collapsed>
                        <k-code-block language="html" code={dedent(markup)} controls="copy wrap" />
                    </k-section>
                </k-frame>
            </k-frame>
        </k-content>
    );
}
