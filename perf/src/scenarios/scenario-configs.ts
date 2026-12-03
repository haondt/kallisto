import type { Scenario } from "../types";
import { CARDS_SCENARIOS } from "./cards";
import { DOCS_BUTTON_ITEM_COUNT } from "./docs-button";
import { SCROLLERS_ITEM_COUNT } from "./scrollers";

export interface ScenarioConfig {
    // How many elements marked `data-perf-item` the page has
    itemCount: number;
    // What the harness does to the first of them, or inside it, to measure interaction latency
    interaction: { selector: string; action: "type" | "click" };
}

const CARD_INTERACTION = { selector: "[data-perf-item] input", action: "type" } as const;
const ITEM_INTERACTION = { selector: "[data-perf-item]", action: "click" } as const;

export const SCENARIO_CONFIGS: Record<Scenario, ScenarioConfig> = {
    "cards-1000": { itemCount: CARDS_SCENARIOS["cards-1000"].cardCount, interaction: CARD_INTERACTION },
    "cards-nested": { itemCount: CARDS_SCENARIOS["cards-nested"].cardCount, interaction: CARD_INTERACTION },
    "docs-button": { itemCount: DOCS_BUTTON_ITEM_COUNT, interaction: ITEM_INTERACTION },
    scrollers: { itemCount: SCROLLERS_ITEM_COUNT, interaction: ITEM_INTERACTION },
};
