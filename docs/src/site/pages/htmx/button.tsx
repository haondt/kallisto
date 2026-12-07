import { ComponentTag } from "../../components/component-tag.tsx";
import { Layout } from "../../layout.tsx";

export default function Button() {
    return (
        <Layout title="Button" path="/htmx/button">
            <k-section variant="title" label="Button">
                <p>
                    Put <k-code>hx-*</k-code> attributes on the <ComponentTag component="button" /> itself: clicks on
                    the inner button reach it.
                </p>
            </k-section>

            <k-section label="Loading spinner" link indent:desktop flex="column" gap="card">
                <p>
                    <k-code>showloading</k-code> and <k-code>hideloading</k-code> take event names, so point them at
                    htmx's request events:
                </p>
                <k-code-block
                    language="html"
                    code={`<k-button hx-post="/save" showloading="htmx:before:request" hideloading="htmx:finally:request">Save</k-button>`}
                />
                <p>
                    Use <k-code>htmx:finally:request</k-code>: <k-code>htmx:after:request</k-code> doesn't fire when the
                    connection fails, so the spinner would never stop.
                </p>
                <p>
                    The events fire on the element that makes the request. For a submit button, that's the form, so
                    point <k-code>loadingsource</k-code> at it:
                </p>
                <k-code-block
                    language="html"
                    code={`<k-form>
  <form id="signup" hx-post="/signup">
    ...
    <k-button
      type="submit"
      loadingsource="#signup"
      showloading="htmx:before:request"
      hideloading="htmx:finally:request"
    >Sign up</k-button>
  </form>
</k-form>`}
                />
            </k-section>
        </Layout>
    );
}
