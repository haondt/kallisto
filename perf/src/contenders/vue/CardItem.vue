<script setup lang="ts">
import type { CardContent } from "../../scenarios/cards";

defineProps<{ content: CardContent }>();
</script>

<template>
    <div class="card" data-perf-item>
        <h2 class="card-title">{{ content.title }}</h2>
        <button class="button" type="button">{{ content.buttonLabel }}</button>
        <span class="chip">{{ content.chipLabel }}</span>
        <label class="field">
            <span class="field-label">{{ content.fieldLabel }}</span>
            <input class="field-control" type="text" :placeholder="content.fieldPlaceholder">
        </label>
        <slot />
    </div>
</template>
