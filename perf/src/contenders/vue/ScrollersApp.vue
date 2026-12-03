<script setup lang="ts">
import { onMounted } from "vue";
import { PERF_READY_EVENT } from "../../ready";
import { createScrollers } from "../../scenarios/scrollers";
import ScrollerList from "./ScrollerList.vue";

const scrollers = createScrollers();

onMounted(() => window.dispatchEvent(new Event(PERF_READY_EVENT)));
</script>

<template>
    <main class="units">
        <template v-for="(scroller, index) in scrollers" :key="index">
            <ScrollerList v-if="scroller.kind === 'list'" :list="scroller" />
            <pre v-else-if="scroller.kind === 'code'" class="scroller scroller-x" data-perf-item><code>{{ scroller.code }}</code></pre>
            <div v-else class="scroller scroller-x" data-perf-item>
                <table>
                    <thead><tr><th v-for="header in scroller.headers" :key="header">{{ header }}</th></tr></thead>
                    <tbody>
                        <tr v-for="(row, rowIndex) in scroller.rows" :key="rowIndex"><td v-for="cell in row" :key="cell">{{ cell }}</td></tr>
                    </tbody>
                </table>
            </div>
        </template>
    </main>
</template>
