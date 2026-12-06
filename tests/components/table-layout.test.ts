import { expect, test } from "bun:test";
import { placeCells } from "../../src/components/table/layout.ts";

function cell(name: string, colspan = 1, rowspan = 1) {
    return { name, colspan, rowspan };
}
function spots(groups: ReturnType<typeof cell>[][][]) {
    return placeCells(groups).cells.map((p) => [p.cell.name, p.row, p.column, p.rowSpan, p.columnSpan]);
}

test("places plain rows one cell per column", () => {
    const layout = placeCells([
        [
            [cell("a"), cell("b")],
            [cell("c"), cell("d")],
        ],
    ]);

    expect(layout.rowCount).toBe(2);
    expect(layout.columnCount).toBe(2);
    expect(layout.cells.map((p) => [p.cell.name, p.row, p.column])).toEqual([
        ["a", 1, 1],
        ["b", 1, 2],
        ["c", 2, 1],
        ["d", 2, 2],
    ]);
});

test("a colspan pushes the next cell along", () => {
    expect(spots([[[cell("a", 2), cell("b")]]])).toEqual([
        ["a", 1, 1, 1, 2],
        ["b", 1, 3, 1, 1],
    ]);
});

test("a rowspan makes later rows skip the column", () => {
    expect(spots([[[cell("a", 1, 2), cell("b")], [cell("c")]]])).toEqual([
        ["a", 1, 1, 2, 1],
        ["b", 1, 2, 1, 1],
        ["c", 2, 2, 1, 1],
    ]);
});

test("a cell spanning both ways blocks a rectangle", () => {
    expect(spots([[[cell("a", 2, 2), cell("b")], [cell("c")], [cell("d"), cell("e"), cell("f")]]])).toEqual([
        ["a", 1, 1, 2, 2],
        ["b", 1, 3, 1, 1],
        ["c", 2, 3, 1, 1],
        ["d", 3, 1, 1, 1],
        ["e", 3, 2, 1, 1],
        ["f", 3, 3, 1, 1],
    ]);
});

test("a rowspan stops at the end of its group", () => {
    const layout = placeCells([[[cell("a", 1, 5)]], [[cell("b")]]]);

    expect(layout.cells.map((p) => [p.cell.name, p.row, p.rowSpan])).toEqual([
        ["a", 1, 1],
        ["b", 2, 1],
    ]);
});

test("the grid is as wide as the widest row", () => {
    expect(placeCells([[[cell("a")], [cell("b"), cell("c"), cell("d")]]]).columnCount).toBe(3);
});

test("spans below 1 count as 1", () => {
    expect(spots([[[cell("a", 0, 0), cell("b")]]])).toEqual([
        ["a", 1, 1, 1, 1],
        ["b", 1, 2, 1, 1],
    ]);
});

test("an empty table has no cells", () => {
    const layout = placeCells([]);

    expect([layout.rowCount, layout.columnCount, layout.cells, layout.bundles]).toEqual([0, 0, [], []]);
});

test("finds the cell in a slot, including one that spans into it", () => {
    const layout = placeCells([[[cell("a", 2, 2), cell("b")], [cell("c")]]]);

    expect(
        ["1:1", "1:2", "2:1", "2:2", "1:3", "2:3"].map((slot) => {
            const [r, c] = slot.split(":").map(Number);
            return layout.at(r!, c!)?.cell.name;
        }),
    ).toEqual(["a", "a", "a", "a", "b", "c"]);
    expect(layout.at(3, 1)).toBeUndefined();
});

test("rows without a rowspan are bundles of one", () => {
    expect(placeCells([[[cell("a")], [cell("b")], [cell("c")]]]).bundles).toEqual([
        { firstRow: 1, lastRow: 1 },
        { firstRow: 2, lastRow: 2 },
        { firstRow: 3, lastRow: 3 },
    ]);
});

test("a rowspan ties its rows into a bundle", () => {
    const layout = placeCells([[[cell("a", 1, 2), cell("b")], [cell("c")], [cell("d")]]]);

    expect(layout.bundles).toEqual([
        { firstRow: 1, lastRow: 2 },
        { firstRow: 3, lastRow: 3 },
    ]);
});

test("a rowspan that starts inside a bundle extends it", () => {
    const layout = placeCells([[[cell("a", 1, 2), cell("b")], [cell("c", 1, 2)], [cell("d")], [cell("e")]]]);

    expect(layout.bundles).toEqual([
        { firstRow: 1, lastRow: 3 },
        { firstRow: 4, lastRow: 4 },
    ]);
});

test("bundles do not cross row groups", () => {
    expect(placeCells([[[cell("a", 1, 3)]], [[cell("b")]]]).bundles).toEqual([
        { firstRow: 1, lastRow: 1 },
        { firstRow: 2, lastRow: 2 },
    ]);
});
