import "../../../../shared/cards.css";
import { CARDS_SCENARIOS, createCardContents } from "../../../../../scenarios/cards";
import { CardItem, NestedCards } from "../card-item";
import { ReadyHook } from "../ready-hook";

export function generateStaticParams() {
    return Object.keys(CARDS_SCENARIOS).map((scenario) => ({ scenario }));
}

export default async function CardsPage({ params }: { params: Promise<{ scenario: string }> }) {
    const { scenario } = await params;
    const { cardCount, arrangement } = CARDS_SCENARIOS[scenario as keyof typeof CARDS_SCENARIOS];
    const contents = createCardContents(cardCount);
    return (
        <main className="list">
            {arrangement === "nested" ? (
                <NestedCards contents={contents} />
            ) : (
                contents.map((content) => <CardItem key={content.title} content={content} />)
            )}
            <ReadyHook />
        </main>
    );
}
