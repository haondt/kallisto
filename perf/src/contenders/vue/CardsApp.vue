<script setup lang="ts">
import { onMounted } from "vue";
import { PERF_READY_EVENT } from "../../ready";
import { createCardContents } from "../../scenarios/cards";
import CardItem from "./CardItem.vue";
import NestedCards from "./NestedCards.vue";

const props = defineProps<{ cardCount: number; arrangement: "list" | "nested" }>();
const contents = createCardContents(props.cardCount);

onMounted(() => window.dispatchEvent(new Event(PERF_READY_EVENT)));
</script>

<template>
    <main class="list">
        <NestedCards v-if="arrangement === 'nested'" :contents="contents" />
        <CardItem v-for="content in contents" v-else :key="content.title" :content="content" />
    </main>
</template>
