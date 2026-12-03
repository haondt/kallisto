import { createApp } from "vue";
import "../shared/docs-button.css";
import DocsButtonApp from "./DocsButtonApp.vue";

createApp(DocsButtonApp).mount(document.getElementById("app") as HTMLElement);
