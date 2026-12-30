import { url } from "../../../config.ts";
import { Demo } from "../../components/demo.tsx";
import { Layout } from "../../layout.tsx";

const SPACING_SIZES = ["line", "card", "panel", "0", "2xs", "xs", "s", "m", "l", "xl", "2xl", "auto", "blend"];
const SPACING_MULTIPLIER_SIZES = ["2xs", "xs", "s", "m", "l", "xl", "2xl"];
const SPACING_VALUES: Record<string, string> = {
    "0": "0",
    ...Object.fromEntries(SPACING_MULTIPLIER_SIZES.map((size) => [size, `--k-spacing-multiplier-${size}`])),
    line: "--k-line-spacing",
    card: "--k-card-spacing",
    panel: "--k-panel-spacing",
    blend: "--k-blend-height",
    auto: "auto",
};
const COLORS = [
    "inherit",
    "transparent",
    "primary",
    "accent",
    "danger",
    "success",
    "warning",
    "secret",
    "text",
    "text-weak",
    "text-strong",
    "border",
    "border-strong",
    "background",
    "background-strong",
];
const COLOR_LITERALS = ["inherit", "transparent"];
const COLOR_ROWS = [
    { property: "color", prefix: "fg" },
    { property: "background-color", prefix: "bg" },
    { property: "border-color", prefix: "border-color" },
];
const GAP_SIZES = ["line", "card", "panel", "m"];
const SPACING_SIDES = [
    { suffix: "", properties: [""] },
    { suffix: "l", properties: ["-left"] },
    { suffix: "r", properties: ["-right"] },
    { suffix: "t", properties: ["-top"] },
    { suffix: "b", properties: ["-bottom"] },
    { suffix: "x", properties: ["-left", "-right"] },
    { suffix: "y", properties: ["-top", "-bottom"] },
];

const SPACING_ROWS = [
    { properties: ["gap"], prefix: "gap", sizes: GAP_SIZES },
    ...(["margin", "padding"] as const).flatMap((property) =>
        SPACING_SIDES.map(({ suffix, properties }) => ({
            properties: properties.map((side) => `${property}${side}`),
            prefix: `${property[0]}${suffix}`,
            sizes: property === "margin" ? SPACING_SIZES : SPACING_SIZES.filter((size) => size !== "auto"),
        })),
    ),
];

const FLEX_ALIGNMENTS = ["flex-start", "flex-end", "center"];
const FLEX_JUSTIFICATIONS = [...FLEX_ALIGNMENTS, "space-around", "space-between"];
interface Declaration {
    property: string;
    value: string;
}

interface ClassEntry {
    names: string[];
    declarations: Declaration[];
    note?: string;
}

function declareClasses(property: string, classes: { names: string[]; value: string; note?: string }[]): ClassEntry[] {
    return classes.map(({ names, value, note }) => ({ names, declarations: [{ property, value }], note }));
}

const FLEX_ENTRIES: ClassEntry[] = [
    ...declareClasses("display", [{ names: [".flex"], value: "flex" }]),
    ...declareClasses("flex-direction", [
        { names: [".flex-column", ".flex-col"], value: "column" },
        { names: [".flex-column-reverse", ".flex-col-reverse"], value: "column-reverse" },
        { names: [".flex-row"], value: "row" },
    ]),
    ...declareClasses("flex-wrap", [
        { names: [".flex-wrap-wrap"], value: "wrap" },
        { names: [".flex-wrap-lte-s"], value: "wrap", note: "on small screens only" },
    ]),
    ...declareClasses("flex-grow", [{ names: [".flex-grow-1"], value: "1" }]),
    ...declareClasses(
        "justify-content",
        FLEX_JUSTIFICATIONS.map((value) => ({ names: [`.justify-content-${value}`], value })),
    ),
    ...declareClasses(
        "align-items",
        FLEX_ALIGNMENTS.map((value) => ({ names: [`.align-items-${value}`], value })),
    ),
];

const OVERFLOW_VALUES = ["auto", "hidden"];
const SIZING_ENTRIES: ClassEntry[] = [
    ...declareClasses("width", [{ names: [".width-full"], value: "100%" }]),
    ...declareClasses("height", [{ names: [".height-full"], value: "100%" }]),
    ...declareClasses("max-width", [{ names: [".max-width-content"], value: "--k-content-max-width" }]),
    ...declareClasses("max-height", [{ names: [".max-height-full"], value: "100%" }]),
    ...declareClasses(
        "min-height",
        ["auto", "0", "fit-content"].map((value) => ({ names: [`.min-height-${value}`], value })),
    ),
];
const POSITIONING_ENTRIES: ClassEntry[] = [
    ...declareClasses(
        "position",
        ["relative", "absolute", "sticky"].map((value) => ({ names: [`.pos-${value}`, `.position-${value}`], value })),
    ),
    ...declareClasses("top", [{ names: [".top-0"], value: "0" }]),
    ...declareClasses("bottom", [{ names: [".bottom-0"], value: "0" }]),
    ...declareClasses("left", [{ names: [".left-0"], value: "0" }]),
    ...declareClasses("right", [{ names: [".right-0"], value: "0" }]),
    ...declareClasses("inset", [{ names: [".inset-0"], value: "0" }]),
    {
        names: [".sticky"],
        declarations: [
            { property: "position", value: "sticky" },
            { property: "top", value: "0" },
        ],
    },
    {
        names: [".sticky-bottom"],
        declarations: [
            { property: "position", value: "sticky" },
            { property: "bottom", value: "0" },
        ],
    },
    ...declareClasses("z-index", [{ names: [".z-1"], value: "1" }]),
];

const FONT_SIZES: Record<string, string> = {
    xs: "0.75 × text size",
    s: "0.875 × text size",
    m: "1 × text size",
    l: "1.125 × text size",
    xl: "1.3125 × text size",
    "2xl": "1.5 × text size",
    "3xl": "2.625 × text size",
    "4xl": "4 × text size",
};
const FONT_DISPLAY_SIZES: Record<string, string> = { s: "4 × text size", m: "8 × text size", l: "12 × text size" };
const FONT_WEIGHTS: Record<string, string> = {
    normal: "--k-text-font-weight",
    bold: "--k-strong-font-weight",
};
const TEXT_STYLES = ["title", "subtitle", "text", "hint"];
const BORDER_SIDES = ["", "-top", "-right", "-bottom", "-left"];
const BORDER_VALUE = "--k-border-width solid --k-color-border";
const TEXT_ENTRIES: ClassEntry[] = [
    ...TEXT_STYLES.map((style) => {
        const weightAndColorStyle = style === "hint" ? "text" : style;
        return {
            names: [`.${style}`],
            declarations: [
                { property: "font-size", value: `--k-${style}-font-size` },
                { property: "font-weight", value: `--k-${weightAndColorStyle}-font-weight` },
                { property: "color", value: `--k-color-${weightAndColorStyle}` },
            ],
        };
    }),
    ...declareClasses("font-size", [
        ...Object.entries(FONT_SIZES).map(([name, value]) => ({ names: [`.font-${name}`], value })),
        { names: [".font-title"], value: "--k-title-font-size" },
        { names: [".font-subtitle"], value: "--k-subtitle-font-size" },
        ...Object.entries(FONT_DISPLAY_SIZES).map(([name, value]) => ({ names: [`.font-display-${name}`], value })),
    ]),
    ...declareClasses(
        "font-weight",
        Object.entries(FONT_WEIGHTS).map(([name, value]) => ({ names: [`.font-${name}`], value })),
    ),
    ...declareClasses("font-style", [{ names: [".italic"], value: "italic" }]),
    ...declareClasses("text-transform", [{ names: [".uppercase"], value: "uppercase" }]),
    ...declareClasses("font-family", [{ names: [".monospace"], value: "--k-monospace-fonts" }]),
    ...declareClasses("text-align", [
        { names: [".text-align-start"], value: "start" },
        { names: [".text-align-center"], value: "center" },
        { names: [".text-align-end"], value: "end" },
    ]),
    ...declareClasses("white-space", [
        { names: [".white-space-nowrap"], value: "nowrap" },
        { names: [".white-space-pre-wrap"], value: "pre-wrap" },
    ]),
    ...declareClasses("list-style", [
        { names: ["ol.list"], value: "decimal" },
        { names: ["ul.list"], value: "disc" },
    ]),
];
const BORDER_ENTRIES: ClassEntry[] = [
    ...BORDER_SIDES.flatMap((side) =>
        declareClasses(`border${side}`, [{ names: [`.border${side}`], value: BORDER_VALUE }]),
    ),
    ...declareClasses("border-radius", [
        { names: [".border-radius"], value: "--k-border-radius" },
        { names: [".border-radius-initial"], value: "initial" },
    ]),
];

const VISIBILITY_ENTRIES: ClassEntry[] = [
    ...declareClasses("display", [
        { names: [".hidden"], value: "none" },
        { names: [".hidden-gte-m"], value: "none", note: "on wide screens only" },
        { names: [".hidden-lte-s"], value: "none", note: "on small screens only" },
        { names: [".hidden-not-first-child"], value: "none", note: "unless it's the first child" },
    ]),
    ...declareClasses("opacity", [{ names: [".opacity-0"], value: "0" }]),
];
const OTHER_ENTRIES: ClassEntry[] = [
    ...declareClasses("cursor", [{ names: [".cursor-pointer", ".clickable"], value: "pointer" }]),
    ...declareClasses("background-color", [
        { names: [".hoverable"], value: "--k-color-background-strong", note: "on hover" },
    ]),
    ...declareClasses(
        "overflow",
        OVERFLOW_VALUES.map((value) => ({ names: [`.overflow-${value}`], value })),
    ),
    ...declareClasses(
        "overflow-x",
        OVERFLOW_VALUES.map((value) => ({ names: [`.overflow-x-${value}`], value })),
    ),
    ...declareClasses(
        "overflow-y",
        OVERFLOW_VALUES.map((value) => ({ names: [`.overflow-y-${value}`], value })),
    ),
];

function PropertyTable({ entries }: { entries: ClassEntry[] }) {
    const rows = entries.flatMap((entry) =>
        entry.declarations.map((declaration, index) => ({ entry, declaration, isFirstOfEntry: index === 0 })),
    );
    return (
        <k-table variant="grid" class="mt-line" align="start">
            <k-thead>
                <k-tr>
                    <k-th wrap="nowrap">Class</k-th>
                    <k-th wrap="nowrap">Property</k-th>
                    <k-th>Value</k-th>
                </k-tr>
            </k-thead>
            <k-tbody>
                {rows.map(({ entry, declaration, isFirstOfEntry }, index) => {
                    const startsPropertyRun = rows[index - 1]?.declaration.property !== declaration.property;
                    const propertyRunLength = rows
                        .slice(index)
                        .findIndex((row) => row.declaration.property !== declaration.property);
                    return (
                        <k-tr>
                            {isFirstOfEntry && (
                                <k-td rowspan={entry.declarations.length}>
                                    <k-lite-frame flex="row-wrap" gap="line">
                                        {entry.names.map((name) => (
                                            <k-code>{name}</k-code>
                                        ))}
                                    </k-lite-frame>
                                </k-td>
                            )}
                            {startsPropertyRun && (
                                <k-td rowspan={propertyRunLength === -1 ? rows.length - index : propertyRunLength}>
                                    <k-code>{declaration.property}</k-code>
                                </k-td>
                            )}
                            <k-td>
                                <k-code>{declaration.value}</k-code>
                                {entry.note && ` ${entry.note}`}
                            </k-td>
                        </k-tr>
                    );
                })}
            </k-tbody>
        </k-table>
    );
}

export default function Utilities() {
    return (
        <Layout title="Utilities" path="/helpers/utilities">
            <k-section variant="title" label="Utilities">
                <p>
                    <k-code>kallisto.utils.css</k-code> is a reset and a set of utility classes.
                </p>
            </k-section>

            <Demo block>
                <div class="flex gap-card align-items-center border border-radius p-card">
                    <div class="subtitle">A row</div>
                    <div class="hint fg-text-weak">with a gap, a border and padding</div>
                    <div class="flex-grow-1"></div>
                    <div class="uppercase fg-accent">end</div>
                </div>
            </Demo>

            <k-lite-frame flex="column" gap="line">
                <p>
                    Most classes are named as <k-code safe>{"<property-shortcut><modifier>-<value>"}</k-code>. For
                    example:
                </p>
                <k-code-block safe language="css">
                    {`
                        .mt-xl {
                            margin-top: calc(
                                var(--k-spacing-multiplier-xl)
                                    * var(--k-spacing-base)
                            ) !important;
                        }
                    `}
                </k-code-block>
            </k-lite-frame>

            <k-section label="Spacing" link indent:desktop flex="column" gap="card">
                <k-table variant="grid" class="mt-line" align="start">
                    <k-thead>
                        <k-tr>
                            <k-th wrap="nowrap"></k-th>
                            <k-th wrap="nowrap" colspan={SPACING_SIZES.length}>
                                Class
                            </k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td>
                                <p class="subtitle">
                                    Value <k-icon name="arrow-right"></k-icon>
                                </p>
                            </k-td>
                            {SPACING_SIZES.map((size) => (
                                <k-td>
                                    <k-code>{SPACING_VALUES[size]}</k-code>
                                </k-td>
                            ))}
                        </k-tr>
                        {SPACING_ROWS.map((row) => (
                            <k-tr>
                                <k-td>
                                    <k-frame flex="row-wrap" gap="line">
                                        {row.properties.map((property) => (
                                            <k-code>{property}</k-code>
                                        ))}
                                    </k-frame>
                                </k-td>
                                {SPACING_SIZES.map((size) => (
                                    <k-td>
                                        {row.sizes.includes(size) && (
                                            <k-code>
                                                .{row.prefix}-{size}
                                            </k-code>
                                        )}
                                    </k-td>
                                ))}
                            </k-tr>
                        ))}
                    </k-tbody>
                </k-table>
            </k-section>

            <k-section label="Flexbox" link indent:desktop flex="column" gap="card">
                <PropertyTable entries={FLEX_ENTRIES} />
            </k-section>

            <k-section label="Sizing" link indent:desktop flex="column" gap="card">
                <PropertyTable entries={SIZING_ENTRIES} />
            </k-section>

            <k-section label="Positioning" link indent:desktop flex="column" gap="card">
                <PropertyTable entries={POSITIONING_ENTRIES} />
            </k-section>

            <k-section label="Colors" link indent:desktop flex="column" gap="card">
                <k-table variant="grid" class="mt-line" align="start">
                    <k-thead>
                        <k-tr>
                            <k-th wrap="nowrap"></k-th>
                            <k-th wrap="nowrap" colspan={COLORS.length}>
                                Class
                            </k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td>
                                <p class="subtitle">
                                    Value <k-icon name="arrow-right"></k-icon>
                                </p>
                            </k-td>
                            {COLORS.map((color) => (
                                <k-td>
                                    <k-code>{COLOR_LITERALS.includes(color) ? color : `--k-color-${color}`}</k-code>
                                </k-td>
                            ))}
                        </k-tr>
                        {COLOR_ROWS.map(({ property, prefix }) => (
                            <k-tr>
                                <k-td>
                                    <k-code>{property}</k-code>
                                </k-td>
                                {COLORS.map((color) => (
                                    <k-td>
                                        <k-code>
                                            .{prefix}-{color}
                                        </k-code>
                                    </k-td>
                                ))}
                            </k-tr>
                        ))}
                    </k-tbody>
                </k-table>
            </k-section>

            <k-section label="Text" link indent:desktop flex="column" gap="card">
                <PropertyTable entries={TEXT_ENTRIES} />
                <p>
                    <k-code>.prose</k-code> styles the bare HTML inside it. See{" "}
                    <a hx-boost="true" href={url("helpers/prose")}>
                        Prose
                    </a>
                    .
                </p>
            </k-section>

            <k-section label="Borders" link indent:desktop flex="column" gap="card">
                <PropertyTable entries={BORDER_ENTRIES} />
            </k-section>

            <k-section label="Visibility" link indent:desktop flex="column" gap="card">
                <PropertyTable entries={VISIBILITY_ENTRIES} />
            </k-section>

            <k-section label="Other" link indent:desktop flex="column" gap="card">
                <PropertyTable entries={OTHER_ENTRIES} />
                <p>
                    <k-code>.blend-shadow-top</k-code> and <k-code>.blend-shadow-bottom</k-code> fade content that
                    scrolls under an element. See{" "}
                    <a hx-boost="true" href={url("helpers/blend")}>
                        Blend
                    </a>
                    .
                </p>
            </k-section>
        </Layout>
    );
}
