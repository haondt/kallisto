/**
 * The header cell in the corner of a matrix table, naming the attribute that varies across the columns and the one that
 * varies down the rows. `indent` is the column the cell's opening tag sits at in the markup it is placed in.
 */
export function renderMatrixCorner(across: string, down: string, indent: number) {
    const outer = " ".repeat(indent);
    const inner = " ".repeat(indent + 4);
    return [
        "<k-th>",
        `${inner}<p class="white-space-nowrap"><k-icon name="arrow-right"></k-icon><k-code>[${across}]</k-code></p>`,
        `${inner}<p class="white-space-nowrap"><k-icon name="arrow-down"></k-icon><k-code>[${down}]</k-code></p>`,
        `${outer}</k-th>`,
    ].join("\n");
}
