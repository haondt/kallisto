import { url } from "../../../config.ts";
import { Layout } from "../../layout.tsx";

export default function Navigation() {
    return (
        <Layout title="Navigation" path="/htmx/navigation">
            <k-frame flex="column" gap="panel" padding="card">
                <k-section variant="title" label="Navigation">
                    <p>Taking advantage of htmx features for navigational components.</p>
                </k-section>

                <k-section label="Sidebar" link indent:desktop flex="column" gap="article">
                    <k-section label="Navigation links" flex="column" gap="card">
                        <p>
                            Put <k-code safe>{"<a>"}</k-code>s inside <k-code safe>{"<k-sidebar-item>"}</k-code>s, and
                            set the <k-code>hx-boost:inherited</k-code> on the <k-code safe>{"<k-sidebar>"}</k-code>.
                        </p>
                        <k-code-block
                            language="html"
                            code={`<k-sidebar hx-boost:inherited="true">
  <k-sidebar-item><a href="/inbox">Inbox</a></k-sidebar-item>
  <k-sidebar-item><a href="/sent">Sent</a></k-sidebar-item>
</k-sidebar>`}
                        />
                    </k-section>

                    <k-section label="Letting Kallisto handle the active item" flex="column" gap="card">
                        <p>
                            Since Kallisto will, by default, handle setting which item is <k-code>[active]</k-code> on
                            click, you don't need to manage the sidebar itself. You can instead swap only the main
                            content, either by using partial components or <k-code>hx-select:inherited</k-code> to omit
                            the sidebar from the response, and <k-code>hx-target:inherited</k-code> to target the main
                            content.
                        </p>
                        <k-code-block
                            language="html"
                            code={`<k-sidebar
  hx-boost:inherited="true"
  hx-select:inherited="#content"
  hx-target:inherited="#content"
  hx-swap:inherited="outerMorph"
>
  <k-sidebar-item><a href="/inbox">Inbox</a></k-sidebar-item>
  <k-sidebar-item><a href="/sent">Sent</a></k-sidebar-item>
</k-sidebar>

<main id="content">...</main>`}
                        />
                    </k-section>

                    <k-section label="Swapping the sidebar from the server" flex="column" gap="card">
                        <p>
                            If you prefer to have htmx handle the sidebar state, with{" "}
                            <k-code>[passive:inherited]</k-code> a click fires <k-code>k:before:select</k-code> and
                            leaves <k-code>[active]</k-code> alone, so the swap alone decides which item is active. See{" "}
                            <a href={url("concepts/passive-components")}>Passive components</a>.
                        </p>
                        <k-code-block
                            language="html"
                            code={`<k-sidebar
  id="nav"
  passive:inherited
  hx-boost:inherited="true"
  hx-target:inherited="#content"
>
  <k-sidebar-item active><a href="/inbox">Inbox</a></k-sidebar-item>
  <k-sidebar-item><a href="/sent">Sent</a></k-sidebar-item>
</k-sidebar>

<main id="content">...</main>`}
                        />
                        <k-code-block
                            language="html"
                            code={`<!-- the response to /sent -->
<div>...the Sent page...</div>

<k-sidebar id="nav" passive:inherited hx-swap-oob="true">
  <k-sidebar-item><a href="/inbox">Inbox</a></k-sidebar-item>
  <k-sidebar-item active><a href="/sent">Sent</a></k-sidebar-item>
</k-sidebar>`}
                        />
                    </k-section>

                    <k-section label="Reacting to a selection" flex="column" gap="card">
                        <p>
                            <k-code>k:before:select</k-code> fires on every item click. Use it as a trigger on the
                            sidebar or any ancestor:
                        </p>
                        <k-code-block
                            language="html"
                            code={`<k-sidebar
  hx-post="/recent"
  hx-trigger="k:before:select"
  hx-swap="none"
  hx-vals='js:{page: ctx.sourceEvent.detail.item.querySelector("a").getAttribute("href")}'
>
  ...
</k-sidebar>`}
                        />
                    </k-section>
                </k-section>
            </k-frame>
        </Layout>
    );
}
