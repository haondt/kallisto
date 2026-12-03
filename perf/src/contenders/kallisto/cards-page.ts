import { type CardContent, type CardsScenario, renderCardArrangement } from "../../scenarios/cards";
import { type KallistoPageOptions, renderKallistoDocument } from "./document";

function renderCard(content: CardContent, innerCard: string): string {
    return [
        `<k-card label="${content.title}" data-perf-item>`,
        `<k-button>${content.buttonLabel}</k-button>`,
        `<k-chip>${content.chipLabel}</k-chip>`,
        `<k-field label="${content.fieldLabel}"><k-text-control placeholder="${content.fieldPlaceholder}"></k-text-control></k-field>`,
        innerCard,
        `</k-card>`,
    ].join("");
}

export function renderCardsPage(scenario: CardsScenario, options?: KallistoPageOptions): string {
    return renderKallistoDocument(
        "Cards",
        `<k-frame flex="column" gap="card" padding="card">
${renderCardArrangement(scenario, renderCard)}
</k-frame>`,
        options,
    );
}
