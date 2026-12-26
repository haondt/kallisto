import {
    COMPONENT_SEARCH_EMPTY_ATTRIBUTE,
    COMPONENT_SEARCH_INPUT_ATTRIBUTE,
    COMPONENT_SEARCH_ROW_ATTRIBUTE,
} from "../../../component-search.ts";
import { url } from "../../../config.ts";
import { COMPONENT_ENTRIES, getComponentPath } from "../../components/component-manifest.tsx";
import { getComponentName } from "../../components/component-title.tsx";
import { Layout } from "../../layout.tsx";

export default function BrowseComponents() {
    return (
        <Layout title="Browse Components" path="/about/components">
            <k-section variant="title" label="Browse Components">
                <p>Every component, searchable by name, tag, description and keywords.</p>
            </k-section>

            <k-lite-frame flex="column" gap="card">
                <k-field>
                    <k-text-control
                        type="search"
                        placeholder="Search"
                        {...{ [COMPONENT_SEARCH_INPUT_ATTRIBUTE]: "" }}
                    ></k-text-control>
                </k-field>
                <k-table maxwidth="full">
                    <k-thead>
                        <k-tr>
                            <k-th>Component</k-th>
                            <k-th grow>Description</k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        {COMPONENT_ENTRIES.map(({ component, description, keywords }) => (
                            <k-tr {...{ [COMPONENT_SEARCH_ROW_ATTRIBUTE]: keywords.join(" ") }}>
                                <k-td>
                                    <k-frame flex="row-wrap" gap="line" align="center">
                                        <a hx-boost="true" href={url(getComponentPath(component))}>
                                            {getComponentName(component)}
                                        </a>
                                        <k-code safe>{`<k-${component}>`}</k-code>
                                    </k-frame>
                                </k-td>
                                <k-td>{description}</k-td>
                            </k-tr>
                        ))}
                    </k-tbody>
                </k-table>
                <k-skeleton-card hidden {...{ [COMPONENT_SEARCH_EMPTY_ATTRIBUTE]: "" }}>
                    No matching components found.
                </k-skeleton-card>
                <script>{`
                    const frame = document.currentScript.parentElement;
                    frame.addEventListener("input", (event) => {
                        if (!event.target.hasAttribute("${COMPONENT_SEARCH_INPUT_ATTRIBUTE}")) return;
                        const words = event.target.value.toLowerCase().split(/\\s+/).filter(Boolean);
                        let shown = 0;
                        for (const row of frame.querySelectorAll("[${COMPONENT_SEARCH_ROW_ATTRIBUTE}]")) {
                            const haystack = (row.textContent + " " + row.getAttribute("${COMPONENT_SEARCH_ROW_ATTRIBUTE}")).toLowerCase();
                            row.hidden = !words.every((word) => haystack.includes(word));
                            if (!row.hidden) shown++;
                        }
                        frame.querySelector("[${COMPONENT_SEARCH_EMPTY_ATTRIBUTE}]").hidden = shown > 0;
                    });
                `}</script>
            </k-lite-frame>
        </Layout>
    );
}
