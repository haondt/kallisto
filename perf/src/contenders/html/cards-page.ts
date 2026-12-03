import { PERF_READY_EVENT } from "../../ready";
import { type CardContent, type CardsScenario, renderCardArrangement } from "../../scenarios/cards";

function renderCard(content: CardContent, innerCard: string): string {
    return [
        `<div class="card" data-perf-item>`,
        `<h2 class="card-title">${content.title}</h2>`,
        `<button class="button" type="button">${content.buttonLabel}</button>`,
        `<span class="chip">${content.chipLabel}</span>`,
        `<label class="field"><span class="field-label">${content.fieldLabel}</span>` +
            `<input class="field-control" type="text" placeholder="${content.fieldPlaceholder}"></label>`,
        innerCard,
        `</div>`,
    ].join("");
}

export function renderCardsPage(scenario: CardsScenario): string {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cards</title>
<link rel="stylesheet" href="styles.css">
</head>
<body>
<main class="list">
${renderCardArrangement(scenario, renderCard)}
</main>
<script>window.dispatchEvent(new Event("${PERF_READY_EVENT}"))</script>
</body>
</html>
`;
}
