import { ComponentTag } from "../../components/component-tag.tsx";
import { Layout } from "../../layout.tsx";

export default function Toasts() {
    return (
        <Layout title="Toasts" path="/htmx/toasts">
            <k-section variant="title" label="Toasts">
                <p>
                    Recipes for using <ComponentTag component="toasts" /> with htmx.
                </p>
            </k-section>

            <k-section label="Adding a toast" link indent:desktop flex="column" gap="card">
                <p>
                    Show a toast by appending a <ComponentTag component="toast" /> from the server to a{" "}
                    <ComponentTag component="toasts" />.
                </p>
                <k-code-block
                    language="html"
                    code={`<k-button color="primary" hx-get="/toast" hx-target="#toasts" hx-swap="append">
  Show a toast
</k-button>
<k-toasts id="toasts"></k-toasts>`}
                />
                <p>The server responds with the toast:</p>
                <k-code-block
                    language="html"
                    code={`<k-toast template="success" body="Your changes were saved."></k-toast>`}
                />
            </k-section>
        </Layout>
    );
}
