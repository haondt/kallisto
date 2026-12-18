import { readStyleSheet } from "../../../scripts/css/read-style-sheet.ts";

export default async function nativeElementsCss(): Promise<string> {
    return `@layer kallisto {\n${await readStyleSheet("./native-elements.css", import.meta.url)}\n}`;
}
