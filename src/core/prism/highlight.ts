import { Prism } from "./prism.ts";

/** Prism's HTML for the source, with the text escaped. A language that isn't loaded is plain text. */
export function highlight(source: string, language: string): string {
    const known = Prism.languages[language];
    return known ? Prism.highlight(source, known, language) : Prism.highlight(source, Prism.languages.plain!, "plain");
}
