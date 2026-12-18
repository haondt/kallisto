export function readStyleSheet(relativePath: string, importerUrl: string): Promise<string> {
    return Bun.file(new URL(relativePath, importerUrl)).text();
}
