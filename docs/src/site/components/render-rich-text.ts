import Html, { type Children } from "@kitajs/html";
import type { RichText } from "kallisto/spec";

export function renderRichText({ text, html }: RichText): Children {
    return html ?? Html.escapeHtml(text);
}
