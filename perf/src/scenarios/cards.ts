export interface CardContent {
    title: string;
    buttonLabel: string;
    chipLabel: string;
    fieldLabel: string;
    fieldPlaceholder: string;
}

export type CardArrangement = "list" | "nested";

export interface CardsScenario {
    cardCount: number;
    arrangement: CardArrangement;
}

export const CARDS_SCENARIOS = {
    "cards-1000": { cardCount: 1000, arrangement: "list" },
    // Each card is inside the previous one. Parsers cap how deep markup can nest, so this stays well under 512
    "cards-nested": { cardCount: 100, arrangement: "nested" },
} as const satisfies Record<string, CardsScenario>;

export function createCardContents(cardCount: number): CardContent[] {
    return Array.from({ length: cardCount }, (_, index) => {
        const number = index + 1;
        return {
            title: `Card ${number}`,
            buttonLabel: `Action ${number}`,
            chipLabel: `Tag ${number}`,
            fieldLabel: `Name ${number}`,
            fieldPlaceholder: `Enter a name for card ${number}`,
        };
    });
}

// Renders each card with `renderCard`, which is given the markup of the card nested inside it, or "" for none
export function renderCardArrangement(
    { cardCount, arrangement }: CardsScenario,
    renderCard: (content: CardContent, innerCard: string) => string,
): string {
    const contents = createCardContents(cardCount);
    if (arrangement === "list") return contents.map((content) => renderCard(content, "")).join("\n");
    return contents.reduceRight((innerCard, content) => renderCard(content, innerCard), "");
}
