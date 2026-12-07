import { url } from "../../../config.ts";
import { ComponentTag } from "../../components/component-tag.tsx";
import { Layout } from "../../layout.tsx";

export default function Forms() {
    return (
        <Layout title="Forms" path="/htmx/forms">
            <k-section variant="title" label="Forms">
                <p>
                    A control named in <k-code>hx-include</k-code>, or one that makes the request itself, sends the
                    entries a native element would send. htmx reads such an element's properties and calls{" "}
                    <k-code>reportValidity()</k-code> on it before it sends, so each control provides what htmx reads. A{" "}
                    <k-code safe>{"<form>"}</k-code> needs none of that: the browser collects each control's form value,
                    and checks the form through the controls themselves.
                </p>
            </k-section>

            <k-section label="Text input" link indent:desktop flex="column" gap="card">
                <ul class="list">
                    <li>
                        An invalid control (<k-code>required</k-code>, <k-code>type="email"</k-code>, ...) stops a{" "}
                        <k-code>type="submit"</k-code> button and shows its own message. <k-code>hx-post</k-code> on a
                        plain button sends it anyway unless you add <k-code>hx-validate="true"</k-code>.
                    </li>
                </ul>
                <p>
                    The same goes for <ComponentTag component="textarea-control" />,{" "}
                    <ComponentTag component="custom-control" />, <ComponentTag component="number-control" /> and{" "}
                    <ComponentTag component="cron-control" />, which send their <k-code>value</k-code>.
                </p>
            </k-section>

            <k-section label="Checkbox" link indent:desktop flex="column" gap="card">
                <p>
                    htmx reads <k-code>checked</k-code>, and sends <k-code>value</k-code> only while{" "}
                    <k-code>checked</k-code> is true. A form sends the control's form value, which is{" "}
                    <k-code>value</k-code> while it is checked and nothing otherwise.
                </p>
            </k-section>

            <k-section label="Select" link indent:desktop flex="column" gap="article">
                <p>
                    With <k-code>multiple</k-code>, <k-code>value</k-code> is an array of every chosen value, and a
                    string otherwise: htmx sends each item of an array as its own entry. A form sends the entries of the
                    control's form value.
                </p>
                <k-section label="Searching on the server" flex="column" gap="card">
                    <p>
                        <k-code>k:before:search</k-code> fires when a searchable{" "}
                        <ComponentTag component="select-control" /> opens, with an empty query, and on every edit of its
                        search box. Use it as the trigger, and send back <k-code safe>{"<option>"}</k-code>s: htmx swaps
                        them into the select, and the choices made so far are kept.
                    </p>
                    <k-code-block
                        language="html"
                        code={`<k-field label="Person">
  <k-select-control
    name="person"
    searchable
    passive
    placeholder="Find a person"
    hx-get="/people"
    hx-trigger="k:before:search delay:250ms"
    hx-sync="this:replace"
    hx-vals='js:{q: ctx.sourceEvent.detail.query}'
  ></k-select-control>
</k-field>`}
                    />
                    <p>
                        <k-code>passive</k-code> stops the select from also filtering what the server returns by the
                        typed text. <k-code>delay:250ms</k-code> waits for a pause in typing, and{" "}
                        <k-code>hx-sync</k-code> drops a response that is out of date. See{" "}
                        <a hx-boost="true" href={url("concepts/passive-components")}>
                            Passive components
                        </a>{" "}
                        for <k-code>passive</k-code> on other components.
                    </p>
                </k-section>
            </k-section>

            <k-section label="File" link indent:desktop flex="column" gap="card">
                <p>
                    <k-code>type</k-code> is <k-code>"file"</k-code> and <k-code>files</k-code> holds the chosen file:
                    htmx sends the <k-code>files</k-code> of an element that says it is a <k-code>file</k-code>. With
                    nothing chosen htmx sends nothing, where a form sends an empty file. A form that holds a file is
                    sent as <k-code>multipart/form-data</k-code> by its <ComponentTag component="form" />. A file sent
                    from a single element in <k-code>hx-include</k-code> needs{" "}
                    <k-code>hx-encoding="multipart/form-data"</k-code>, as with a native file input.
                </p>
            </k-section>
        </Layout>
    );
}
