<script setup lang="ts">
import type { ScrollerList } from "../../scenarios/scrollers";

defineProps<{ list: ScrollerList }>();
</script>

<template>
    <div class="scroller" data-perf-item>
        <div v-for="row in list.rows" :key="row.label" class="row">
            <div class="row-main">
                <span>{{ row.label }}</span>
                <button class="button" type="button">{{ row.buttonLabel }}</button>
            </div>
            <ScrollerList v-if="row.nested" :list="row.nested" />
        </div>
    </div>
</template>
