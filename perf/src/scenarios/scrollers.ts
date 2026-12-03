// Scrolling regions: a mix of lists of rows that nest scrollers inside their rows, wide tables and wide code blocks.

export const TOP_LEVEL_UNIT_COUNT = 50;
const ROWS_PER_TOP_LEVEL_LIST = 20;
const ROWS_PER_NESTED_LIST = 8;
const NESTED_LIST_EVERY_ROWS = 5;
const DEEPER_LIST_EVERY_ROWS = 4;
const TABLE_COLUMN_COUNT = 12;
const TABLE_ROW_COUNT = 12;

export type ScrollerKind = "list" | "table" | "code";

export interface ScrollerRow {
    label: string;
    buttonLabel: string;
    nested: ScrollerList | null;
}

export interface ScrollerList {
    kind: "list";
    rows: ScrollerRow[];
}

export interface ScrollerTable {
    kind: "table";
    headers: string[];
    rows: string[][];
}

export interface ScrollerCode {
    kind: "code";
    code: string;
}

export type Scroller = ScrollerList | ScrollerTable | ScrollerCode;

// Of every five units: three lists, a table and a code block
function pickKind(index: number): ScrollerKind {
    const position = index % 5;
    if (position === 3) return "table";
    if (position === 4) return "code";
    return "list";
}

function createList(path: string, rowCount: number, depth: number): ScrollerList {
    const rows = Array.from({ length: rowCount }, (_, index): ScrollerRow => {
        const interval = depth === 0 ? NESTED_LIST_EVERY_ROWS : DEEPER_LIST_EVERY_ROWS;
        const hasNested = depth < 2 && index % interval === 0;
        const rowPath = `${path}.${index + 1}`;
        return {
            label: `Row ${rowPath}`,
            buttonLabel: "Open",
            nested: hasNested ? createList(rowPath, ROWS_PER_NESTED_LIST, depth + 1) : null,
        };
    });
    return { kind: "list", rows };
}

export function createScrollers(): Scroller[] {
    return Array.from({ length: TOP_LEVEL_UNIT_COUNT }, (_, index): Scroller => {
        const kind = pickKind(index);
        const path = String(index + 1);
        if (kind === "table") {
            return {
                kind,
                headers: Array.from({ length: TABLE_COLUMN_COUNT }, (_, column) => `Column ${column + 1}`),
                rows: Array.from({ length: TABLE_ROW_COUNT }, (_, row) =>
                    Array.from({ length: TABLE_COLUMN_COUNT }, (_, column) => `Cell ${path}.${row + 1}.${column + 1}`),
                ),
            };
        }
        if (kind === "code") {
            return {
                kind,
                code: Array.from(
                    { length: 8 },
                    (_, line) => `const value${path}_${line} = compute(${Array.from({ length: 24 }, (_, arg) => `argument${arg}`).join(", ")});`,
                ).join("\n"),
            };
        }
        return createList(path, ROWS_PER_TOP_LEVEL_LIST, 0);
    });
}

// Every scroller is marked: the lists at every depth, the tables and the code blocks
function countScrollers(scroller: Scroller): number {
    if (scroller.kind !== "list") return 1;
    return 1 + scroller.rows.reduce((sum, row) => sum + (row.nested ? countScrollers(row.nested) : 0), 0);
}
export const SCROLLERS_ITEM_COUNT = createScrollers().reduce((sum, scroller) => sum + countScrollers(scroller), 0);
