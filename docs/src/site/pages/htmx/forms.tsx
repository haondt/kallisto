import { url } from "../../../config.ts";
import { ComponentTag } from "../../components/component-tag.tsx";
import { Layout } from "../../layout.tsx";

export default function Forms() {
    return (
        <Layout title="Forms" path="/htmx/forms">
            <k-section variant="title" label="Forms">
                <p>
                    Recipes for using <ComponentTag component="form" /> and the various{" "}
                    <k-code safe>{"<k-*-control>"}</k-code> components with htmx.
                </p>
            </k-section>
            <k-section label="Select" link indent:desktop flex="column" gap="article">
                <k-section label="Searching on the server" flex="column" gap="card">
                    <p>
                        <k-code>k:before:search</k-code> fires when a searchable{" "}
                        <ComponentTag component="select-control" /> opens, and on every edit of its search box. Use it
                        as the trigger, and send back <k-code safe>{"<option>"}</k-code> elements. htmx swaps them into
                        the select, and the choices made so far are kept.
                    </p>
                    <k-code-block
                        language="html"
                        code={`<k-field label="Person">
  <k-select-control
    name="person"
    searchable
    data-k-passive
    placeholder="Find a person"
    hx-get="/people"
    hx-trigger="k:before:search delay:250ms"
    hx-sync="this:replace"
    hx-vals='js:{q: ctx.sourceEvent.detail.query}'
  ></k-select-control>
</k-field>`}
                    />
                    <p>
                        <a hx-boost="true" href={url("concepts/passive-components")}>
                            <k-code>[data-k-passive]</k-code>
                        </a>{" "}
                        stops the select from doing any client-side filtering, <k-code>delay:250ms</k-code> waits for a
                        pause in typing, and <k-code>hx-sync</k-code> drops a response that is out of date.
                    </p>
                </k-section>
            </k-section>
        </Layout>
    );
}
