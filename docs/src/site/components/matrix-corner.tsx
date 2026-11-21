/**
 * The header cell in the corner of a matrix table, naming the attribute that varies across the columns and the one that
 * varies down the rows.
 */
export function MatrixCorner({ across, down }: { across: string; down: string }) {
    return (
        <k-th>
            <p class="white-space-nowrap">
                <k-icon name="arrow-right"></k-icon>
                <k-code>[{across}]</k-code>
            </p>
            <p class="white-space-nowrap">
                <k-icon name="arrow-down"></k-icon>
                <k-code>[{down}]</k-code>
            </p>
        </k-th>
    );
}
