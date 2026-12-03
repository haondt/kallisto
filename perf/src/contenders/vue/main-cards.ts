import { createApp } from "vue";
import type { CardsScenario } from "../../scenarios/cards";
import "../shared/cards.css";
import App from "./CardsApp.vue";

const root = document.getElementById("app") as HTMLElement;
createApp(App, {
    cardCount: Number(root.dataset.cardCount),
    arrangement: root.dataset.arrangement as CardsScenario["arrangement"],
}).mount(root);
