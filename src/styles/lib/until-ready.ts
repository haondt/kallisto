// virtual:until-ready.css: styles a k-* tag until it is ready (`:state(ready)`), so it doesn't flash unstyled before its
// own styles apply. Every rule stops at ready, because a rule on the element itself would beat the component's `:host`
// rules.

import { componentTags } from "../../../scripts/css/tags.ts";
import { CONFIG_META_NAME } from "../../core/config/config-group.ts";
import {
    PROGRESSIVE_ATTRIBUTE,
    SCRIPT_PROGRESSIVE_ATTRIBUTE,
    UNREADY_STYLE_TOKEN,
    UNREADY_STYLES,
} from "../../core/config/progressive-settings.ts";
import { BREAKPOINTS } from "../../core/responsive/breakpoints.ts";

const EVERY_INSTANCE = ["*"] as const;

type UntilReadyEntry = { alsoReadyWhen?: readonly string[]; styles?: string; otherwiseStyles?: string };

// Per tag, or per selector that starts with a tag (`k-field[label]`), `alsoReadyWhen` lists selectors for the instances that count as ready before they are. `styles` is what the
// rest have until they are ready, and `otherwiseStyles` what the instances that count as ready have.
const STYLES_UNTIL_READY: Record<string, UntilReadyEntry> = {
    "k-content": {
        alsoReadyWhen: EVERY_INSTANCE,
        otherwiseStyles: `
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 100%;
            min-width: 0;
            & > * {
                box-sizing: border-box;
                width: 100%;
            }
        `,
    },
    "k-content[maxwidth=s]": {
        alsoReadyWhen: EVERY_INSTANCE,
        otherwiseStyles: `
            & > * {
                max-width: var(--k-content-max-width-s);
            }
        `,
    },
    "k-content[maxwidth=m]": {
        alsoReadyWhen: EVERY_INSTANCE,
        otherwiseStyles: `
            & > * {
                max-width: var(--k-content-max-width-m);
            }
        `,
    },
    "k-content[maxwidth=l]": {
        alsoReadyWhen: EVERY_INSTANCE,
        otherwiseStyles: `
            & > * {
                max-width: var(--k-content-max-width-l);
            }
        `,
    },
    "k-content[maxwidth=xl]": {
        alsoReadyWhen: EVERY_INSTANCE,
        otherwiseStyles: `
            & > * {
                max-width: var(--k-content-max-width-xl);
            }
        `,
    },
    "k-page": {
        alsoReadyWhen: EVERY_INSTANCE,
        otherwiseStyles: `
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            grid-template-rows: auto 1fr;
            min-height: var(--k-page-viewport-height);
            background: var(--k-color-background);
            & > [slot="header"] {
                grid-column: 1 / -1;
                grid-row: 1;
            }
            @media ${BREAKPOINTS.mobile} {
                & > [slot="sidebar"] {
                    display: none;
                }
            }
            @media ${BREAKPOINTS.desktop} {
                grid-template-columns: var(--k-sidebar-width) minmax(0, 1fr);
                & > [slot="sidebar"] {
                    grid-column: 1;
                    grid-row: 2;
                }
                & > :not([slot]) {
                    grid-column: 2;
                    grid-row: 2;
                }
            }
        `,
    },
    "k-page[rail]": {
        alsoReadyWhen: EVERY_INSTANCE,
        otherwiseStyles: `
            @media ${BREAKPOINTS.desktop} {
                grid-template-columns: var(--k-sidebar-rail-width) minmax(0, 1fr);
                & > [slot="sidebar"] {
                    width: var(--k-sidebar-rail-width);
                }
            }
        `,
    },
    "k-site-header": {
        alsoReadyWhen: EVERY_INSTANCE,
        otherwiseStyles: `
            display: flex;
            align-items: center;
            gap: var(--k-card-spacing);
            padding: var(--k-card-spacing);
            border-bottom: var(--k-page-border-width) solid var(--k-color-border);
            & > [slot="end"]:not([slot="end"] ~ [slot="end"]) {
                margin-inline-start: auto;
            }
            & > [slot="middle"] ~ [slot="middle"],
            & > [slot="end"] ~ [slot="end"] {
                margin-inline-start: calc(var(--k-line-spacing) - var(--k-card-spacing));
            }
            @media ${BREAKPOINTS.mobile} {
                padding: var(--k-line-spacing);
            }
        `,
    },
};

function indentDeclarations(declarations: string) {
    return declarations
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .join("\n    ");
}

const HIDDEN = "visibility: hidden;";

// A page with progressive rendering leaves elements unready for longer, so it also skips laying out their contents.
// `visibility` stays, since `content-visibility` does nothing on an inline box.
const SKIPPED_CONTENT = "content-visibility: hidden;\n    contain-intrinsic-size: auto none;";
const VISIBILITY_ONLY_TOKEN = `${UNREADY_STYLE_TOKEN}=${UNREADY_STYLES.visibility}`;
const PROGRESSIVE_PAGES = [
    `:root:not([${SCRIPT_PROGRESSIVE_ATTRIBUTE}]):has(> head > meta[name="${CONFIG_META_NAME}"][${PROGRESSIVE_ATTRIBUTE}]:not([${PROGRESSIVE_ATTRIBUTE}~="${VISIBILITY_ONLY_TOKEN}"]))`,
    `:root[${SCRIPT_PROGRESSIVE_ATTRIBUTE}="${UNREADY_STYLES.contentVisibility}"]`,
];

export default async function untilReadyCss(): Promise<string> {
    const plain = (await componentTags())
        .filter((tag) => !STYLES_UNTIL_READY[tag])
        .map((tag) => `${tag}:not(:state(ready))`);
    const entries = Object.entries(STYLES_UNTIL_READY).flatMap(([selector, entry]) => {
        const unready = `${selector}:not(:state(ready))`;
        const counted = entry.alsoReadyWhen && `:is(${entry.alsoReadyWhen.join(", ")})`;
        const rules: string[] = [];
        if (entry.alsoReadyWhen !== EVERY_INSTANCE) {
            const styles = indentDeclarations(entry.styles ?? HIDDEN);
            rules.push(`\n${unready}${counted ? `:not(${counted})` : ""} {\n    ${styles}\n}\n`);
        }
        if (counted && entry.otherwiseStyles)
            rules.push(`\n${unready}${counted} {\n    ${indentDeclarations(entry.otherwiseStyles)}\n}\n`);
        return rules;
    });
    return `/* Generated by src/styles/lib/until-ready.ts. */
${plain.join(",\n")} {
    ${HIDDEN}
}
${PROGRESSIVE_PAGES.map((page) => `${page} :is(${plain.join(", ")})`).join(",\n")} {
    ${SKIPPED_CONTENT}
}
${entries.join("")}`;
}
