/** What sorting and filtering compare in a cell: its `value` attribute, or its text. */
export function readCellValue(cell: Element | undefined) {
    return cell?.getAttribute("value") ?? cell?.textContent?.trim() ?? "";
}
