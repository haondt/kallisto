import { type CardContent, type CardsScenario, renderCardArrangement } from "../../scenarios/cards";
import { renderWebAwesomeDocument, type WebAwesomePageOptions } from "./document";

function renderCard(content: CardContent, innerCard: string): string {
    return [
        `<wa-card data-perf-item>`,
        `<div slot="header">${content.title}</div>`,
        `<div class="wa-stack">`,
        `<wa-button>${content.buttonLabel}</wa-button>`,
        `<wa-tag>${content.chipLabel}</wa-tag>`,
        `<wa-input label="${content.fieldLabel}" placeholder="${content.fieldPlaceholder}"></wa-input>`,
        innerCard,
        `</div>`,
        `</wa-card>`,
    ].join("");
}

export function renderCardsPage(scenario: CardsScenario, options: WebAwesomePageOptions): string {
    return renderWebAwesomeDocument(
        "Cards",
        `<div class="wa-stack">
${renderCardArrangement(scenario, renderCard)}
</div>`,
        options,
    );
}
