import { contentsToString, type PropsWithChildren } from "@kitajs/html";
import beautify from "js-beautify";

const BEAUTIFY_OPTIONS = {
    indent_size: 2,
    wrap_line_length: 0,
    inline_custom_elements: false,
    inline: ["a", "code", "em", "k-code", "span", "strong", "i"],
    content_unformatted: ["k-code-block", "pre", "textarea"],
};

/**
 * Shows its markup live, with the source below in a collapsed section. The markup is the JSX children, laid out for the
 * source. The preview is a wrapping row, or with `block` a column of full-width children.
 */
export function Demo({ block, children }: PropsWithChildren<{ block?: boolean }>) {
    const markup = String(contentsToString([children]));
    const source = beautify.html(markup, BEAUTIFY_OPTIONS);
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
                        <k-code-block language="html" code={source} controls="copy wrap" />
                    </k-section>
                </k-frame>
            </k-frame>
        </k-content>
    );
}
