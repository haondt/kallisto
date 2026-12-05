export interface CellSpans {
    colspan: number;
    rowspan: number;
}

/** A cell's place in the grid, counted from 1. */
export interface PlacedCell<C> {
    cell: C;
    row: number;
    column: number;
    rowSpan: number;
    columnSpan: number;
}

/** Rows `firstRow` to `lastRow` (counted from 1) that a `rowspan` ties together. A row with no `rowspan` is a bundle of its own. */
export interface RowBundle {
    firstRow: number;
    lastRow: number;
}

export interface GridLayout<C> {
    rowCount: number;
    columnCount: number;
    cells: PlacedCell<C>[];
    bundles: RowBundle[];
    /** The cell occupying a slot, whether it starts there or spans into it. */
    at(row: number, column: number): PlacedCell<C> | undefined;
}

/**
 * Places cells the way an HTML table does: a cell takes the first column its row has free, a spanning cell occupies
 * the slots below and beside it, and later rows skip them. Row groups are lists of rows, rows are lists of cells; a
 * `rowspan` stops at the end of its group.
 */
export function placeCells<C extends CellSpans>(rowGroups: C[][][]): GridLayout<C> {
    const occupied = new Map<string, PlacedCell<C>>();
    const cells: PlacedCell<C>[] = [];
    let row = 0;
    let columnCount = 0;
    for (const rowGroup of rowGroups) {
        for (const [rowIndex, rowCells] of rowGroup.entries()) {
            row++;
            let column = 1;
            for (const cell of rowCells) {
                while (occupied.has(`${row}:${column}`)) column++;
                const columnSpan = Math.max(1, cell.colspan);
                const rowSpan = Math.min(Math.max(1, cell.rowspan), rowGroup.length - rowIndex);
                const placedCell = { cell, row, column, rowSpan, columnSpan };
                for (let spannedRow = row; spannedRow < row + rowSpan; spannedRow++)
                    for (let spannedColumn = column; spannedColumn < column + columnSpan; spannedColumn++)
                        occupied.set(`${spannedRow}:${spannedColumn}`, placedCell);
                cells.push(placedCell);
                column += columnSpan;
                columnCount = Math.max(columnCount, column - 1);
            }
        }
    }
    return {
        rowCount: row,
        columnCount,
        cells,
        bundles: bundleRows(row, cells),
        at: (atRow, atColumn) => occupied.get(`${atRow}:${atColumn}`),
    };
}

function bundleRows(rowCount: number, cells: PlacedCell<unknown>[]): RowBundle[] {
    const lastRowReached = new Array<number>(rowCount + 1).fill(0);
    for (const { row, rowSpan } of cells) lastRowReached[row] = Math.max(lastRowReached[row] ?? 0, row + rowSpan - 1);
    const bundles: RowBundle[] = [];
    for (let firstRow = 1; firstRow <= rowCount; ) {
        let lastRow = firstRow;
        for (let row = firstRow; row <= lastRow; row++) lastRow = Math.max(lastRow, lastRowReached[row] ?? 0);
        bundles.push({ firstRow, lastRow });
        firstRow = lastRow + 1;
    }
    return bundles;
}
