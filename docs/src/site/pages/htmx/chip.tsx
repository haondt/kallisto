import { ComponentTag } from "../../components/component-tag.tsx";
import { Layout } from "../../layout.tsx";

export default function Chip() {
    return (
        <Layout title="Chip" path="/htmx/chip">
            <k-section variant="title" label="Chip">
                <p>
                    Recipes for using <ComponentTag component="chip" /> with htmx.
                </p>
            </k-section>

            <k-section label="Telling the server about a deletion" link indent:desktop flex="column" gap="card">
                <p>
                    <k-code>k:before:delete</k-code> fires before the chip removes itself. Use it as a trigger on the
                    chip or any ancestor, and read the chip from the event:
                </p>
                <k-code-block
                    language="html"
                    code={`<k-chips
  hx-post="/tags/remove"
  hx-trigger="k:before:delete"
  hx-swap="none"
  hx-vals='js:{tag: ctx.sourceEvent.detail.item.value}'
>
  <k-chip value="urgent" deletable>urgent</k-chip>
  <k-chip value="design" deletable>design</k-chip>
</k-chips>`}
                />
            </k-section>
        </Layout>
    );
}
